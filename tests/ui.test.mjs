import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../addon/content/ui.js", import.meta.url), "utf8");
const collection = { libraryID: 1, key: "COLL0001" };
const collectionRow = { isCollection: () => true, ref: collection };
const libraryRow = { isCollection: () => false };

function zotero10Context(rows, overrides = {}) {
  return {
    collectionTreeRows: rows,
    get collectionTreeRow() { throw new Error("Removed in Zotero 10"); },
    ...overrides
  };
}

async function setup() {
  let menu;
  const binding = { bindingID: "binding-a" };
  const sandbox = vm.createContext({
    Zotero: {
      PreferencePanes: { register: async () => {} },
      MenuManager: { registerMenu: options => { menu = options; } }
    },
    ZotBindConfig: {
      find: (libraryID, key) => {
        assert.equal(libraryID, collection.libraryID);
        assert.equal(key, collection.key);
        return binding;
      }
    }
  });
  vm.runInContext(source, sandbox);
  const ui = sandbox.ZotBindUI;
  await ui.init({ id: "zotbind@kiichi.dev", rootURI: "file:///addon/" });
  return { ui, menu: menu.menus[0], binding };
}

test("Zotero 9 collection menu retains single-row behavior", async () => {
  const { ui, binding } = await setup();
  const context = { collectionTreeRow: collectionRow };
  assert.equal(ui.contextCollection(context), collection);
  assert.equal(ui.bindingForContext(context), binding);
  assert.equal(ui.contextCollection({ collectionTreeRow: libraryRow }), null);
  assert.equal(ui.contextCollection(null), null);
});

test("Zotero 10 menu uses the plural context without reading the removed getter", async () => {
  const { ui, menu, binding } = await setup();
  const context = zotero10Context([collectionRow], {
    setVisible: visible => assert.equal(visible, true),
    setEnabled: enabled => assert.equal(enabled, true)
  });
  assert.equal(ui.contextCollection(context), collection);
  assert.equal(ui.bindingForContext(context), binding);
  menu.onShowing(null, context);
  for (const item of menu.menus) item.onShowing?.(null, context);
  let synced;
  ui.syncContext = input => { synced = input; };
  menu.menus.find(item => item.l10nID === "zotbind-menu-sync-now").onCommand(null, context);
  assert.equal(synced, context);
});

test("Zotero 10 empty, non-collection and multiple selections cannot act on a binding", async () => {
  const { ui, menu } = await setup();
  for (const rows of [[], [libraryRow], [collectionRow, collectionRow], [collectionRow, libraryRow]]) {
    const context = zotero10Context(rows, {
      setVisible: visible => assert.equal(visible, false),
      setEnabled: enabled => assert.equal(enabled, false)
    });
    assert.equal(ui.contextCollection(context), null);
    assert.equal(ui.bindingForContext(context), null);
    menu.onShowing(null, context);
    for (const item of menu.menus) item.onShowing?.(null, context);
    for (const item of menu.menus.filter(item => item.l10nID !== "zotbind-menu-preferences")) {
      await item.onCommand?.(null, context);
    }
  }
});
