# Pathway Navigation Bar Widget

### Widget ID: `org.openedx.frontend.widget.learning.pathwayNavigationBar.v1`

### Slot ID (owned by the shell): `org.openedx.frontend.slot.header.courseNavigationBar.v1`

### Props: none

## Description

The tabs of a pathway page (Outline, Progress and Achievements), in the shell's navigation bar below the header, where the shell shows the course tabs on course pages. Despite its name, the slot is not course specific. Learning inserts the widget on its pathway routes only (condition: `org.openedx.frontend.role.pathway` active).

The widget takes the pathway ID from the URL, and marks as active the tab whose URL the page is at. It renders nothing until the pathway page has loaded the pathway.

To remove the tabs, or to replace them with your own, use an operation on this widget.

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
+          slotId: 'org.openedx.frontend.slot.header.courseNavigationBar.v1',
+          op: WidgetOperationTypes.REMOVE,
+          relatedId: 'org.openedx.frontend.widget.learning.pathwayNavigationBar.v1',
+        },
+      ],
+    },
   ],
 };
```
