# ZotBind

ZotBind is a Zotero 9–10 add-on that binds a collection to a local papers directory and keeps symbolic links to the collection's primary PDFs synchronized. Link names use Zotero's native citation key and fall back to the item key.

## Install

1. Open Zotero 9 or 10.
2. Choose **Tools → Plugins**.
3. Open the gear menu and choose **Install Plugin From File…**.
4. Select `dist/zotbind-[version].xpi` and restart Zotero if requested.

## Usage

Right-click a collection and choose **ZotBind → Set papers directory…**, or open the ZotBind pane in Zotero Preferences.

Select one collection to use the ZotBind context menu. With multiple rows selected in Zotero 10, the menu is hidden.

If ZotBind was disabled after upgrading to Zotero 10, install `zotbind-0.1.4.xpi` or later using the steps above. Version 0.1.4 raises the compatibility limit to `10.0.*` and supports Zotero 10's collection-menu API. Existing bindings are preserved.

> [!NOTE]
> The author has only tested this add-on on macOS. They are not sure whether it works on Windows or Linux. On Windows, symbolic links require Developer Mode or a process account with symbolic-link permission. ZotBind reports an error rather than copying files when symlink creation is unavailable.

## Safety and data access

ZotBind reads collection metadata and local attachment paths. It writes a manifest, a crash-recovery journal during synchronization, and manifest-owned symbolic links only in directories selected by the user. It does not read PDF contents, modify Zotero attachments, overwrite ordinary files, or delete entries whose ownership cannot be established.

## Build and test

```sh
npm test
npm run check
npm run build
```

`npm run build` creates a versioned XPI, its SHA-256 checksum, and `updates.json`. The artifact declares Zotero `9.0`–`10.0.*` compatibility. Before publishing, run the operating-system and Zotero-version release matrix in `zotbind-spec.md`.

Version 0.1.4 was verified on macOS with Zotero 10.0.7: upgrading the disabled 0.1.3 installation, enabling the plugin, opening the collection menu and Preferences, retaining existing bindings, and synchronizing an existing collection. Automated menu tests cover both Zotero 9 and 10, including multiple selections. The full cross-platform release matrix has not been run for this version.
