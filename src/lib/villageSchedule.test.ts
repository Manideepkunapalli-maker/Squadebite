import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VILLAGE_CULINARY_SCHEDULE,
  getActiveCulinaryPhase,
  getTimeSlotFromHour,
  getVillageCulinaryMoment,
  validateAuthCredentials,
} from './villageSchedule';

test('VILLAGE_CULINARY_SCHEDULE provides all 21 unique 7-day x 3-slot combinations with varied 3D scenes', () => {
  assert.equal(VILLAGE_CULINARY_SCHEDULE.length, 21);
  const ids = new Set(VILLAGE_CULINARY_SCHEDULE.map((m) => m.id));
  assert.equal(ids.size, 21);

  const morningVariants = new Set(
    VILLAGE_CULINARY_SCHEDULE.filter((m) => m.slot === 'morning').map((m) => m.sceneVariant)
  );
  const afternoonVariants = new Set(
    VILLAGE_CULINARY_SCHEDULE.filter((m) => m.slot === 'afternoon').map((m) => m.sceneVariant)
  );
  const nightVariants = new Set(
    VILLAGE_CULINARY_SCHEDULE.filter((m) => m.slot === 'night').map((m) => m.sceneVariant)
  );

  assert.equal(morningVariants.size, 3);
  assert.equal(afternoonVariants.size, 3);
  assert.equal(nightVariants.size, 3);
  assert.equal(getVillageCulinaryMoment(0, 'morning').sceneVariant, 'ghee_dosa');
  assert.equal(getVillageCulinaryMoment(1, 'afternoon').sceneVariant, 'banana_thali');
  assert.equal(getVillageCulinaryMoment(3, 'night').sceneVariant, 'kulhad_litti');
});

test('getTimeSlotFromHour maps morning, afternoon, and night windows accurately', () => {
  assert.equal(getTimeSlotFromHour(7), 'morning');
  assert.equal(getTimeSlotFromHour(11), 'morning');
  assert.equal(getTimeSlotFromHour(13), 'afternoon');
  assert.equal(getTimeSlotFromHour(17), 'afternoon');
  assert.equal(getTimeSlotFromHour(21), 'night');
  assert.equal(getTimeSlotFromHour(2), 'night');
});

test('getActiveCulinaryPhase returns sequential phases over 18s cycle', () => {
  const moment = getVillageCulinaryMoment(1, 'morning');
  assert.equal(getActiveCulinaryPhase(moment, 1).index, 0);
  assert.equal(getActiveCulinaryPhase(moment, 6).index, 1);
  assert.equal(getActiveCulinaryPhase(moment, 11).index, 2);
  assert.equal(getActiveCulinaryPhase(moment, 16).index, 3);
  assert.equal(getActiveCulinaryPhase(moment, 19).index, 0);
});

test('validateAuthCredentials enforces non-empty name, handle, and passcode', () => {
  const emptyLogin = validateAuthCredentials({
    mode: 'login',
    name: '',
    handle: 'abc',
    password: '123',
    segment: 'S1',
    zoneId: 'Z1',
  });
  assert.equal(emptyLogin.valid, false);

  const emptySignupName = validateAuthCredentials({
    mode: 'signup',
    name: 'A',
    handle: 'riya@student.edu.in',
    password: 'pass',
    segment: 'S1',
    zoneId: 'Z1',
  });
  assert.equal(emptySignupName.valid, false);

  const validSignup = validateAuthCredentials({
    mode: 'signup',
    name: 'Manideep',
    handle: 'manideep@student.edu.in',
    password: 'pass',
    segment: 'S2',
    zoneId: 'Z2',
  });
  assert.equal(validSignup.valid, true);
  assert.equal(validSignup.error, null);
});
