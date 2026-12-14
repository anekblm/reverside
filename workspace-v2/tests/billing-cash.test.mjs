import test from 'node:test';
import assert from 'node:assert/strict';
import { forecastSaaS } from '../src/engine/cohort-budget.js';

const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-8*Math.max(1,Math.abs(a),Math.abs(b)),`${a} != ${b}`);
const fixture=(extra={})=>({
  months:24,granularity:'month',openingARR:0,openingCustomers:0,acv:12000,targetARR:12000,
  annualChurn:0,annualExpansionComp:0,grossMargin:.8,newCustomerFirstMonthPhasePercent:100,
  newARRByPeriod:Array.from({length:24},(_,m)=>m===6?12000:0),...extra,
});
const amounts=(plan,key)=>plan.months.map(m=>m[key]);
const assertSameOperatingPlan=(a,b)=>{
  for(const key of ['startARR','endARR','newARR','churnARR','expansionARR','recognizedRevenue',
    'existingRevenue','newRevenue','newCustomers','endCustomers','newACV','grossProfit','cogsPaid','smPaid','operatingContribution'])
    assert.deepEqual(amounts(a,key),amounts(b,key),key+' must be independent of billing');
  assert.deepEqual(a.annualCAC,b.annualCAC);
  assert.deepEqual(a.annualCustomers,b.annualCustomers);
};

test('a July annual prepayment collects 12,000 while Year 1 earns only 6,000; renewal is next July',()=>{
  const monthly=forecastSaaS(fixture());
  const annual=forecastSaaS(fixture({billingMode:'annual_upfront'}));
  assertSameOperatingPlan(monthly,annual);
  approx(monthly.years[0].recognizedRevenue,6000);
  approx(annual.years[0].recognizedRevenue,6000);
  approx(monthly.years[0].cashCollected,6000);
  approx(annual.years[0].cashCollected,12000);
  approx(annual.months[6].invoicedAmount,12000);
  approx(annual.months[18].invoicedAmount,12000);
  for(const m of annual.months) if(![6,18].includes(m.index)) approx(m.invoicedAmount,0);
  approx(annual.summary.endingARR,12000);
});

test('annual invoices remain whole even when the horizon ends in the service start month',()=>{
  const cfg=fixture({months:12,newARRByPeriod:Array.from({length:12},(_,m)=>m===11?12000:0)});
  const annual=forecastSaaS({...cfg,billingMode:'annual_upfront'});
  approx(annual.years[0].recognizedRevenue,1000);
  approx(annual.years[0].invoicedAmount,12000);
  approx(annual.years[0].cashCollected,12000);
  const delayed=forecastSaaS({...cfg,billingMode:'annual_upfront',collectionLagMonths:1});
  approx(delayed.years[0].recognizedRevenue,1000);
  approx(delayed.summary.totalInvoiced,12000);
  approx(delayed.summary.totalCashCollected,0);
});

test('collection delay shifts invoices in both modes and never shifts earned revenue',()=>{
  for(const billingMode of ['monthly','annual_upfront']) {
    const immediate=forecastSaaS(fixture({billingMode}));
    const delayed=forecastSaaS(fixture({billingMode,collectionLagMonths:2}));
    assertSameOperatingPlan(immediate,delayed);
    assert.deepEqual(amounts(delayed,'invoicedAmount'),amounts(immediate,'invoicedAmount'));
    assert.deepEqual(amounts(delayed,'cashCollected'),[0,0,...amounts(immediate,'invoicedAmount').slice(0,-2)]);
  }
});

test('opening customers renew evenly by default, or in the chosen month of each plan year',()=>{
  const cfg=fixture({openingARR:120000,openingCustomers:10,targetARR:120000,newARRByPeriod:Array(24).fill(0)});
  const spread=forecastSaaS({...cfg,billingMode:'annual_upfront'});
  assert.ok(spread.months.every(m=>m.invoicedAmount===10000));
  for(const openingRenewalMonth of [0,6,11]) {
    const specific=forecastSaaS({...cfg,billingMode:'annual_upfront',openingRenewalMonth});
    assertSameOperatingPlan(spread,specific);
    for(const m of specific.months) approx(m.invoicedAmount,m.index%12===openingRenewalMonth?120000:0);
  }
  const startsLater=forecastSaaS({...cfg,billingMode:'annual_upfront',openingRenewalMonth:6,openingCash:50000});
  approx(startsLater.months[0].startCash,50000);
  approx(startsLater.months[0].cashCollected,0);
});

test('renewal charges the surviving cohort opening CARR and does not add mid-term refunds or expansion invoices',()=>{
  for(const annualExpansionComp of [0,.2]) {
    const cfg=fixture({newARRByPeriod:Array.from({length:24},(_,m)=>m===0?12000:0),
      churnPeriod:'month',churnRate:.1,newCustomerRetentionEnabled:true,annualExpansionComp});
    const monthly=forecastSaaS({...cfg,billingMode:'monthly'});
    const annual=forecastSaaS({...cfg,billingMode:'annual_upfront'});
    assertSameOperatingPlan(monthly,annual);
    approx(annual.months[0].invoicedAmount,12000);
    const renewing=annual.months[12].cohortFlows.find(c=>c.firstInvoiceMonth===0);
    approx(annual.months[12].invoicedAmount,renewing.startARR);
    for(const m of annual.months) if(![0,12].includes(m.index)) approx(m.invoicedAmount,0);
  }
});

test('first-month service phasing changes earned revenue without discounting the annual contract invoice',()=>{
  for(const phase of [0,50,100]) {
    const cfg=fixture({newCustomerFirstMonthPhasePercent:phase});
    const monthly=forecastSaaS({...cfg,billingMode:'monthly'});
    const annual=forecastSaaS({...cfg,billingMode:'annual_upfront'});
    assertSameOperatingPlan(monthly,annual);
    approx(annual.months[6].recognizedRevenue,1000*phase/100);
    approx(annual.months[6].invoicedAmount,12000);
  }
});

test('annual billing preserves the automatic target solve, price expansion and cost allocation across horizons',()=>{
  for(const months of [6,12,24,36,60]) {
    const cfg=fixture({months,newARRByPeriod:undefined,openingARR:120000,openingCustomers:10,
      targetARR:600000,annualChurn:.2,annualExpansionComp:.1,priceNewOnExpansion:true,
      cacByYear:Array(Math.ceil(months/12)).fill(1500),collectionLagMonths:1,
      openingCash:50000,otherOpexMonthly:2000});
    const monthly=forecastSaaS({...cfg,billingMode:'monthly'});
    const annual=forecastSaaS({...cfg,billingMode:'annual_upfront',openingRenewalMonth:0});
    assertSameOperatingPlan(monthly,annual);
    for(const p of [...annual.monthlyBridge,...annual.quarters,...annual.years]) {
      const slice=annual.months.slice(p.startMonth-1,p.endMonth);
      approx(p.invoicedAmount,slice.reduce((n,m)=>n+m.invoicedAmount,0));
      approx(p.cashCollected,slice.reduce((n,m)=>n+m.cashCollected,0));
      approx(p.startCash+p.cashCollected-p.cogsPaid-p.smPaid-p.otherOpexPaid,p.endCash);
    }
  }
});

test('monthly is backward-compatible by default and invalid billing inputs are rejected',()=>{
  assert.deepEqual(forecastSaaS(fixture()),forecastSaaS(fixture({billingMode:'monthly'})));
  for(const billingMode of ['annual','weekly',false,2])
    assert.throws(()=>forecastSaaS(fixture({billingMode})),/Billing mode/);
  for(const openingRenewalMonth of [-1,12,1.5,'0',NaN])
    assert.throws(()=>forecastSaaS(fixture({openingRenewalMonth})),/Opening renewal month/);
});


test('billing stays independent of revenue under monthly, quarterly and annual budget input',()=>{
  for(const granularity of ['month','quarter','year']) {
    const cfg=fixture({granularity,newARRByPeriod:undefined});
    const monthly=forecastSaaS({...cfg,billingMode:'monthly'});
    const annual=forecastSaaS({...cfg,billingMode:'annual_upfront'});
    assertSameOperatingPlan(monthly,annual);
    approx(annual.summary.totalInvoiced,annual.months.reduce((n,m)=>n+m.invoicedAmount,0));
  }
});
