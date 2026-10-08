import test from "node:test";
import assert from "node:assert/strict";

import { getScreenContext, publishScreenContext } from "./screenContext.js";

test("publishes and clears the screen context", () => {
  const clear = publishScreenContext({ currentStep: 2 });
  assert.deepEqual(getScreenContext(), { currentStep: 2 });
  clear();
  assert.equal(getScreenContext(), null);
});

test("an old cleanup does not remove newer context", () => {
  const clearOld = publishScreenContext({ currentStep: 1 });
  publishScreenContext({ currentStep: 2 });
  clearOld();
  assert.deepEqual(getScreenContext(), { currentStep: 2 });
  publishScreenContext(null);
});
