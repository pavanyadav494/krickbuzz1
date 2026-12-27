import {describe,it,expect} from 'vitest';
import {overs,runRate,bucketFor,predictionPoints,upcomingOver} from '@/lib/cricket';
describe('cricket rules from the brief',()=>{
 it('counts overs using legal deliveries only',()=>{expect(overs(17)).toBe('2.5');expect(overs(18)).toBe('3.0');});
 it('calculates run rate from legal balls',()=>{expect(runRate(24,12)).toBe('12.00');expect(runRate(0,0)).toBe('0.00');});
 it('uses the requested bucket boundaries',()=>{expect(bucketFor(5)).toBe('0-5');expect(bucketFor(6)).toBe('6-10');expect(bucketFor(10)).toBe('6-10');expect(bucketFor(11)).toBe('11+');});
 it('awards 10 for correct predictions',()=>{expect(predictionPoints('6-10',8)).toBe(10);});
 it('awards 3 only for adjacent buckets',()=>{expect(predictionPoints('0-5',8)).toBe(3);expect(predictionPoints('0-5',12)).toBe(0);});
 it('offers only an over that has not started',()=>{expect(upcomingOver(12)).toBe(3);expect(upcomingOver(13)).toBe(4);});
});
