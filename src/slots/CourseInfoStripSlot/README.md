# Course Info Strip Slot

### Slot ID: `org.openedx.frontend.slot.learning.courseInfoStrip.v1`

### Slot Props

* `courseId?: string` - the ID of the current course.

## Description

This slot renders a strip between the header and the course tabs of every course page, with information about the current course. For example, it can be used to tell the learner that their trial access to the course ends soon, or that they are viewing an archived run of the course. Learning's [Course Info Strip widget](../../widgets/CourseInfoStrip/README.md) places it in the shell's header.

By default, it lists the pathways that include the current course and in which the learner is enrolled. When the pathways do not fit in the strip, the remaining ones are shown in a "+N" popover. The default strip is not rendered when the course is not included in any of the learner's pathways.

## Examples

### Default content

![Course info strip slot with default content](./images/screenshot_default.png)

### Replaced with a custom strip

![Course info strip slot with a custom strip](./images/screenshot_custom.png)

Add the following to your site config to replace the default strip with a custom one. The diff below is against this package's `site.config.dev.tsx`.

```diff
-import { EnvironmentTypes, SiteConfig, footerApp, headerApp, shellApp } from '@openedx/frontend-base';
+import {
+  EnvironmentTypes, SiteConfig, WidgetOperationTypes, footerApp, headerApp, shellApp,
+} from '@openedx/frontend-base';

 import { learningApp } from './src';

 import '@openedx/frontend-base/shell/style';

+const TrialStrip = () => (
+  <div className="bg-primary text-white small py-2 px-4">
+    Your trial access to this course ends in 6 days.
+  </div>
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
+          slotId: 'org.openedx.frontend.slot.learning.courseInfoStrip.v1',
+          id: 'org.example.widget.trialStrip',
+          op: WidgetOperationTypes.REPLACE,
+          relatedId: 'defaultContent',
+          component: TrialStrip,
+        },
+      ],
+    },
   ],
 };
```

To hide the strip, use `WidgetOperationTypes.REMOVE` with `relatedId: 'defaultContent'`.
