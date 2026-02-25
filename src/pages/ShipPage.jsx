import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { allTestsPassed, countPassed, readTestChecklist } from "../lib/testChecklist";

function ShipPage() {
  const checklistState = readTestChecklist();
  const passed = countPassed(checklistState);
  const unlocked = allTestsPassed(checklistState);

  return (
    <section className="mx-auto w-full max-w-4xl space-y-6 p-6 md:p-8">
      <Card>
        <CardHeader>
          <CardTitle>Ship Gate</CardTitle>
          <CardDescription>Release is gated by mandatory verification checks.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-slate-700">Tests Passed: {passed} / 10</p>
          {unlocked ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              Shipping unlocked. All checklist items are complete.
            </div>
          ) : (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Shipping is locked until all 10 tests are passed.
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Link
              to="/prp/07-test"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
            >
              Open Test Checklist
            </Link>
            {unlocked ? (
              <span className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">Ready to Ship</span>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

export default ShipPage;
