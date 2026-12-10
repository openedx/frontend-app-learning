# Courseware sidebars

Two sidebars sit beside the unit content, in the same row:

- the **navigation sidebar** (the course outline), documented in [`sidebars/course-outline/`](sidebars/course-outline/README.md);
- the **auxiliary sidebar**, which holds the panels of the _sidebar widgets_ a site registers. Learning registers none of its own: the in-context discussions panel, for one, is the [Discussions app's widget](https://github.com/openedx/frontend-app-discussions#the-in-context-sidebar), and is documented there.

One panel is open at a time, across both. `SidebarProvider` decides which, on every unit change: the course outline by default, and, for a learner who last had a widget's panel open, the first sidebar widget available on the unit, in the order of the panels in the auxiliary sidebar slot. A learner's toggles go through `useSidebar().toggleSidebar(id)`.

## Adding a sidebar widget

A sidebar widget is two slot operations under one widget ID, plus an optional third that sets its options:

| Where | What |
|---|---|
| `org.openedx.frontend.slot.learning.auxiliarySidebarTrigger.v1` ([slot](../../../slots/AuxiliarySidebarTriggerSlot/README.md)) | the trigger: the button above the unit that opens the panel |
| `org.openedx.frontend.slot.learning.auxiliarySidebar.v1` ([slot](../../../slots/AuxiliarySidebarSlot/README.md)) | the panel |
| the same slot, as a widget options operation on the panel | the widget's availability and provider |

The shared widget ID is what pairs a trigger with its panel, and what the options operation names. The panel slot is the list of sidebar widgets: options for a widget with no panel are ignored, and a trigger whose panel is gone is not rendered.

The order of the panels in their slot is the order of the widgets: the first one available on the unit is the one that opens, and the triggers follow the same order. A widget goes ahead of another the way it does in any slot, with `PREPEND` or `INSERT_BEFORE` on its panel.

```tsx
import { App, WidgetOperationTypes } from '@openedx/frontend-base';
import {
  auxiliarySidebarSlotId,
  auxiliarySidebarTriggerSlotId,
  type AuxiliarySidebarWidgetOptions,
} from '@openedx/frontend-app-learning';

const notesSidebarId = 'org.example.widget.notesSidebar.v1';

const notesOptions: AuxiliarySidebarWidgetOptions = {
  isAvailable: ({ course }) => !!course.notes?.enabled,
};

const notesApp: App = {
  appId: 'org.example.app.notes',
  slots: [
    {
      slotId: auxiliarySidebarTriggerSlotId,
      id: notesSidebarId,
      op: WidgetOperationTypes.APPEND,
      component: NotesTrigger,
    },
    {
      slotId: auxiliarySidebarSlotId,
      id: notesSidebarId,
      op: WidgetOperationTypes.APPEND,
      component: NotesPanel,
    },
    {
      slotId: auxiliarySidebarSlotId,
      relatedId: notesSidebarId,
      op: WidgetOperationTypes.OPTIONS,
      options: { ...notesOptions },
    },
  ],
};
```

Add the app to the site config's `apps`. The smallest sidebar widget is the first two operations alone: with no options, it is always available.

### The options

```ts
interface AuxiliarySidebarWidgetOptions {
  isAvailable?: (context: SidebarAvailabilityContext) => boolean;   // per unit, may call hooks; default: always
  Provider?: ComponentType<{ children: ReactNode }>;                // mounted inside the sidebar provider
}
```

The package exports this type, and `SidebarAvailabilityContext`, the type of `isAvailable`'s argument. An option of the wrong kind is left out, so its default applies. When several operations set options on the same widget, they merge in the order the operations were declared, so a later app can change one option of an earlier app's widget, such as its availability check.

#### `isAvailable`

`isAvailable` is asked about the unit the learner is on. It receives `courseId`, `unitId` and `course`: the courseware, course home and outline metadata, merged, with every field optional, since the first check can run before the data arrives.

There may be no unit: on a sequence URL that names none, `unitId` is `undefined`. A check must cope with that, usually by answering `false`, as the one below does.

`SidebarProvider` calls it while it renders, so it may call hooks. A widget that needs data of its own reads a query there, and answers `false` until the data is in:

```ts
import { useQuery } from '@tanstack/react-query';

const useNotesAvailable = ({ courseId, unitId }) => {
  const { data: notedUnits } = useQuery({
    queryKey: ['org.example.notes', courseId],
    queryFn: () => fetchNotedUnits(courseId),
  });
  return !!notedUnits?.includes(unitId);
};

const notesOptions: AuxiliarySidebarWidgetOptions = { isAvailable: useNotesAvailable };
```

Calling hooks asks two things of it, as of any hook:

- It calls the same hooks, in the same order, every time: no hook behind a condition or an early return. Naming it like a hook, as above, lets the linter hold it to that.
- It is called on every render of `SidebarProvider`, not only when the unit changes, so keep it cheap. A query hook is fine: it requests once, and serves later renders from its cache.

It runs outside the widget's own `Provider`, and outside `useSidebar()`'s context, so it can read neither: what it needs from the sidebar is in its argument. A plain function, with no hooks, works as before.

If the list of sidebar widgets changes while the page is up (a `condition` on a panel's operation), `SidebarProvider` starts over with the new list, and its state with it: the sidebar makes its usual choice again, and the page it wraps mounts anew.

#### `Provider`

`Provider` wraps the whole page inside `SidebarProvider`, whether or not the widget is available, for as long as the sidebar is mounted. That is the place for state the trigger and the panel share. Inside it, `useSidebar()`, which the package exports, gives the course and unit IDs. A provider that needs nothing from the sidebar belongs in the app's own `providers` instead, which the shell mounts site-wide.

### The trigger and the panel

Both receive the slots' props: `courseId`, `sequenceId` and `unitId`. Wrap them in the components Learning uses for its own, for the standard look and behavior:

```tsx
import { Icon } from '@openedx/paragon';
import { EditNote } from '@openedx/paragon/icons';
import { SidebarBase, SidebarTriggerBase } from '@openedx/frontend-app-learning';

const NotesTrigger = () => (
  <SidebarTriggerBase sidebarId={notesSidebarId} ariaLabel="Show notes">
    <Icon src={EditNote} className="m-0 m-auto" />
  </SidebarTriggerBase>
);

const NotesPanel = ({ courseId, unitId }) => (
  <SidebarBase title="Notes" ariaLabel="Notes" sidebarId={notesSidebarId} className="ml-4">
    <Notes courseId={courseId} unitId={unitId} />
  </SidebarBase>
);
```

`SidebarTriggerBase` toggles the panel of the widget whose ID it is given. `SidebarBase` adds the title bar, the close button and the full-screen behavior on narrow screens, and closes itself when the page posts a `learning.events.sidebar.close` message. The trigger slot draws the marker under the trigger of the open panel.

A trigger only renders while its widget is available on the unit, and so does a panel, so neither needs to repeat the widget's `isAvailable` check. A panel that was open when its widget stopped being available, or before its check had the data to say yes, shows nothing until the check says yes again.

## Removing or replacing another app's widget

Removing a widget's panel switches the widget off: the trigger goes, and so do its options.

```tsx
import { App, WidgetOperationTypes } from '@openedx/frontend-base';
import { auxiliarySidebarSlotId } from '@openedx/frontend-app-learning';

const noNotesSidebarApp: App = {
  appId: 'org.example.app.noNotesSidebar',
  slots: [
    {
      slotId: auxiliarySidebarSlotId,
      op: WidgetOperationTypes.REMOVE,
      relatedId: 'org.example.widget.notesSidebar.v1',
    },
  ],
};
```

To replace a widget, remove it this way and register your own under a new ID. A `condition` on the removal limits it the same way.

## Migrating from `SIDEBAR_WIDGETS`

The legacy app registered sidebar widgets through the `SIDEBAR_WIDGETS` key in `env.config.jsx`. That key is gone. Each field of an entry has a new home:

| `SIDEBAR_WIDGETS` field | Now |
|---|---|
| `id` | the widget ID of the two slot operations, and the `relatedId` of the options operation. Use a namespaced ID (`org.example.widget.notesSidebar.v1`). |
| `Trigger` | the trigger slot operation's `component`. It no longer receives `onClick`: it toggles its own panel, through `SidebarTriggerBase`'s `sidebarId` or `useSidebar().toggleSidebar`. |
| `Sidebar` | the panel slot operation's `component`. |
| `priority` | gone: the order of the panels in the slot. `PREPEND` the panel, or `INSERT_BEFORE` another widget's, to put it ahead. |
| `isAvailable` | the `isAvailable` option. Its argument has no `unit`: a check that needs data of its own loads it with a hook. |
| `Provider` | the `Provider` option, or the app's `providers` if it needs nothing from the sidebar. |
| `enabled` | gone: leave the widget out, or `REMOVE` its panel. |

The built-in upgrade widget is not part of this package. A site that wants an upsell in the sidebar registers it as its own sidebar widget.

The discussions widget is not part of this package either: it belongs to the Discussions app now, under an ID of its own. A learner's stored sidebar that names the old one (`DISCUSSIONS`, or `org.openedx.frontend.widget.learning.discussionsSidebar.v1`) is treated as a widget that is never available. On a wide screen, a unit where some widget is available opens the first one. On a unit where none is, nothing opens, not even the course outline, and the old ID stays stored until the learner picks a sidebar.
