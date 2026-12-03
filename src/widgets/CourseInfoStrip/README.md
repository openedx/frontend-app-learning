# Course Info Strip Widget

### Widget ID: `org.openedx.frontend.widget.learning.courseInfoStrip.v1`

### Slot ID (owned by the shell): `org.openedx.frontend.slot.header.masqueradeBar.v1`

### Props: none

## Description

The strip with information about the current course, between the shell's header and its course bar: above the masquerade bar when it shows, and above the course tabs. The widget renders Learning's [Course Info Strip slot](../../slots/CourseInfoStripSlot/README.md), whose default content lists the learner's pathways that include the course. Learning inserts it on its course routes only (condition: `org.openedx.frontend.role.learningCourse` active).

The widget renders nothing until the course page has loaded the course's metadata, and nothing for a learner without access to the course.

The widget takes the course ID from the URL. Its code loads on first render, in a chunk of its own.

To change what the strip shows, use the [Course Info Strip slot](../../slots/CourseInfoStripSlot/README.md). To remove the strip altogether, remove this widget.

## Examples

### Remove the widget

The diff below is against this package's `site.config.dev.tsx`.

```diff
-import { EnvironmentTypes, SiteConfig, footerApp, headerApp, shellApp } from '@openedx/frontend-base';
+import {
+  EnvironmentTypes, SiteConfig, WidgetOperationTypes, footerApp, headerApp, shellApp,
+} from '@openedx/frontend-base';

 import { learningApp } from './src';

 import '@openedx/frontend-base/shell/style';

 const siteConfig: SiteConfig = {
   // ...
   apps: [
     shellApp,
     headerApp,
     footerApp,
     learningApp,
+    {
+      appId: 'org.example.app.myPlugin',
+      slots: [
+        {
+          slotId: 'org.openedx.frontend.slot.header.masqueradeBar.v1',
+          op: WidgetOperationTypes.REMOVE,
+          relatedId: 'org.openedx.frontend.widget.learning.courseInfoStrip.v1',
+        },
+      ],
+    },
   ],
 };
```
