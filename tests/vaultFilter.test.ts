import test from "node:test";
import assert from "node:assert/strict";
import {
  filterVaultLinksByDomain,
  sortVaultTasksIncompleteFirst,
} from "../src/lib/vaultFilter.ts";

test("filterVaultLinksByDomain and sortVaultTasksIncompleteFirst organize vault items", () => {
  const links = [{ domain: "github.com" }, { domain: "hush.app" }];
  assert.deepEqual(filterVaultLinksByDomain(links, "HUSH"), [{ domain: "hush.app" }]);

  const tasks = [
    { completed: true, text: "Done" },
    { completed: false, text: "Open" },
  ];
  assert.equal(sortVaultTasksIncompleteFirst(tasks)[0].text, "Open");
});
