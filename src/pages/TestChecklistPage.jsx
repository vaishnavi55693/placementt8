import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import {
  TEST_ITEMS,
  allTestsPassed,
  countPassed,
  readTestChecklist,
  resetTestChecklist,
  writeTestChecklist
} from "../lib/testChecklist";

function TestChecklistPage() {
  const [checklistState, setChecklistState] = useState(() => readTestChecklist());
  const passed = useMemo(() => countPassed(checklistState), [checklistState]);
  const isComplete = useMemo(() => allTestsPassed(checklistState), [checklistState]);

  function toggleItem(id) {
    const next = { ...checklistState, [id]: !checklistState[id] };
    setChecklistState(writeTestChecklist(next));
  }

  function handleReset() {
    setChecklistState(resetTestChecklist());
  }

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6 p-6 md:p-8">
      <Card>
        <CardHeader>
          <CardTitle>PRP Test Checklist</CardTitle>
          <CardDescription>Tests Passed: {passed} / 10</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isComplete ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
              Fix issues before shipping.
            </p>
          ) : (
            <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              All tests passed. Shipping is unlocked.
            </p>
          )}
          <button
            onClick={handleReset}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
          >
            Reset checklist
          </button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Verification Items</CardTitle>
          <CardDescription>Mark each item only after completing the test manually.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {TEST_ITEMS.map((item) => (
              <li key={item.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={checklistState[item.id] === true}
                    onChange={() => toggleItem(item.id)}
                    className="mt-1 h-4 w-4 accent-indigo-600"
                  />
                  <span className="space-y-1">
                    <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                    <p className="text-xs text-slate-600">How to test: {item.hint}</p>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </section>
  );
}

export default TestChecklistPage;
