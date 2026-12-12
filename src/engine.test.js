import test from "node:test";
import assert from "node:assert";
import { score, plan } from "./engine.js";
import { makeStudents } from "./data.js";

const all = makeStudents(0);
const get = (n, list = all) => list.find((s) => s.name === n);

test("own normal is respected", () => assert.equal(score(get("Kiran"), all).total, 0));
test("class-wide pattern holds Dev at watch", () => assert.equal(score(get("Dev"), all).level, "watch"));
test("today's plan is ranked", () => assert.deepEqual(plan(all, 0).today.map((s) => s.name), ["Aisha", "Omar", "Aditya"]));
test("Liam's bad week turns him red", () => {
  const after = all.map((s) => (s.name === "Liam" ? { ...s, missed: 3, late: 2 } : s));
  assert.equal(score(get("Liam", after), after).level, "red");
});

test("Priya stays low-drift without false alarm", () => {
  const priya = get("Priya", all);
  const res = score(priya, all);
  assert.ok(priya, "Expected Priya in student list");
  assert.equal(res.total, 0);
  assert.equal(res.level, "ok");
});

test("Aditya escalates to red with 2+ strong signals", () => {
  const after = all.map((s) =>
    s.name === "Aditya"
      ? { ...s, normal: 6, logins: [6, 6, 4, 1], missed: 3, late: 2 }
      : s
  );
  const res = score(get("Aditya", after), after);
  const strongCount = res.parts.filter((p) => p.pts >= 8).length;
  assert.equal(res.level, "red");
  assert.ok(res.total >= 65);
  assert.ok(strongCount >= 2);
});