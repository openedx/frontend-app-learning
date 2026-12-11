# Pathway Tab Links Slot

### Slot ID: `org.openedx.frontend.slot.learning.pathwayTabLinks.v1`

### Slot Props

* `tabs: PathwayTabMetadata[]` - the tabs of the pathway, each with its `tabId`, `title` and `url`.
* `activeTabSlug?: string` - the `tabId` of the tab being shown.

## Description

This slot renders the links in the tab navigation of the pathway pages. Its default content is a link to each of the pathway's tabs, with the active one highlighted.

To add a tab that looks like the others, render `PathwayTabLink`, which the package exports.

## Examples

### Default content

![Pathway tab links slot with default content](./images/screenshot_default.png)

### A custom tab added after the default ones

![Pathway tab links slot with a custom tab](./images/screenshot_custom.png)

Add the following to your site config to add a tab called "Custom Tab". The diff below is against this package's `site.config.dev.tsx`.

```diff
-import { EnvironmentTypes, SiteConfig, footerApp, headerApp, shellApp } from '@openedx/frontend-base';
+import {
+  EnvironmentTypes, SiteConfig, WidgetOperationTypes, footerApp, headerApp, shellApp,
+} from '@openedx/frontend-base';

-import { learningApp } from './src';
+import { learningApp, PathwayTabLink, type PathwayTabLinksSlotProps } from './src';

 import '@openedx/frontend-base/shell/style';

+const CustomTab = ({ activeTabSlug }: PathwayTabLinksSlotProps) => (
+  <PathwayTabLink url="/some/path" slug="custom-link" title="Custom Tab" activeTabSlug={activeTabSlug} />
+);
+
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
+          slotId: 'org.openedx.frontend.slot.learning.pathwayTabLinks.v1',
+          id: 'org.example.widget.customTab',
+          op: WidgetOperationTypes.APPEND,
+          component: CustomTab,
+        },
+      ],
+    },
   ],
 };
```

To hide the default links, use `WidgetOperationTypes.REMOVE` with `relatedId: 'defaultContent'`.
