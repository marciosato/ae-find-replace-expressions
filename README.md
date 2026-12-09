**English** | [Português](README.pt-BR.md)

# Find and Replace in Expressions

A ScriptUI panel for **Adobe After Effects** that finds and replaces text inside the project's **expressions**, with preview, validation and a report.

## Features

- **Scopes:** all compositions, compositions selected in the Project panel, active composition, selected layers or selected properties.
- **Include precomps:** also searches inside the precomps that are used, at every level.
- **Options:** match case, whole word (works with accented letters) and regular expression (with `$1`, `$&` and `$$` in the replacement text).
- **Regex warning:** if the Find text looks like a regular expression (`\(`, `[^`, `.*`...) and the option is off, the panel asks whether to turn it on.
- **Preview:** lists Composition › Layer › Property with the number of matches and shows each expression before and after. You can apply to all items or only to the selected ones.
- **Safety:**
  - If a replacement makes a working expression throw an error, it is reverted automatically.
  - Expressions that changed between the search and the apply step are skipped.
  - Locked layers are unlocked during the change and locked again afterwards.
  - Everything is a single undo step (Ctrl+Z / Cmd+Z).
- **Report:** status of each property, with before and after, which can be saved as `.txt`.
- **Remembers your input:** texts and options are kept between After Effects sessions.
- **English and Portuguese UI:** the system language is used automatically (Portuguese if the system is in Portuguese, English otherwise). You can force a language in the **Language** dropdown at the bottom of the panel.
- **Responsive layout** (options and buttons stack when the panel is narrow) and a progress bar on large projects.
- **No duplicated text:** each expression gets a single global replace. Replacing `Comp` with `Comp - Logistics`, for example, does not repeat the text.

## Installation

1. Copy `Find and Replace in Expressions.jsx` to:
   - **Windows:** `C:\Program Files\Adobe\Adobe After Effects <version>\Support Files\Scripts\ScriptUI Panels\`
   - **macOS:** `/Applications/Adobe After Effects <version>/Scripts/ScriptUI Panels/`
2. Restart After Effects.
3. Open the panel from **Window › Find and Replace in Expressions.jsx**.

You can also run the script without installing it, from **File › Scripts › Run Script File...**. In that case it opens as a floating window.

## How to use

1. Type the text in **Find** and the new text in **Replace with**. Leave "Replace with" empty to delete the matched text.
2. Choose the **Scope** and the options.
3. Click **Find** to see what would change, or **Replace** to apply. With "Preview before replacing" checked, the list appears before anything is changed.
4. Use **Report** to review the last replacement and save it as `.txt`.

### Example: replace `comp("Name")` with `thisComp`

To make expressions always use the current composition instead of a composition name:

- Check **Regular expression**
- Find: `comp\("[^"]*"\)`
- Replace with: `thisComp`

### Example: fix repeated text

To turn `Course - Logistics - Logistics - Logistics` into `Course - Logistics`:

- Check **Regular expression**
- Find: `( - Logistics)+`
- Replace with: ` - Logistics` (with the leading space)
