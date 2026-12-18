import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  navigationGroups,
  searchNavigation,
  searchableNavigation,
  visibleNavigationGroups,
} from '../lib/navigation.ts';

const employee = {permissions: [] as string[]};
const employeeAdmin = {permissions: ['employees.manage']};

test('planned navigation is visible but can never define a route', () => {
  const planned = navigationGroups.flatMap(group => group.items).filter(item => item.status === 'planned');
  assert.ok(planned.length > 0);
  assert.ok(planned.every(item => !('href' in item)));
  assert.ok(visibleNavigationGroups(employee).flatMap(group => group.items).some(item => item.id === 'attendance'));
});

test('available navigation always defines a real route', () => {
  const available = navigationGroups.flatMap(group => group.items).filter(item => item.status === 'available');
  assert.deepEqual(available.map(item => item.href), ['/workspace', '/workspace/employees']);
});

test('employee management visibility requires its independent permission', () => {
  const employeeItems = visibleNavigationGroups(employee).flatMap(group => group.items);
  const adminItems = visibleNavigationGroups(employeeAdmin).flatMap(group => group.items);
  assert.equal(employeeItems.some(item => item.id === 'employees'), false);
  assert.equal(adminItems.some(item => item.id === 'employees'), true);
});

test('search only includes available authorized pages', () => {
  assert.deepEqual(searchableNavigation(employee).map(item => item.id), ['overview']);
  assert.deepEqual(searchableNavigation(employeeAdmin).map(item => item.id), ['overview', 'employees']);
  assert.deepEqual(searchNavigation('attendance', employeeAdmin), []);
});

test('navigation search matches labels and keywords without exposing denied pages', () => {
  assert.deepEqual(searchNavigation('home', employee).map(item => item.href), ['/workspace']);
  assert.deepEqual(searchNavigation('staff', employee), []);
  assert.deepEqual(searchNavigation('staff', employeeAdmin).map(item => item.href), ['/workspace/employees']);
});
