# Defensive Programming and Interaction State

Owns Core Rule 9. Parameter contracts and validation ownership belong to [Abstraction and Cleanup](abstraction-and-cleanup.md); exception handling follows [Async and Try/Catch](async-and-try-catch.md).

## Mandatory Rules

1. **Choose the control scope required by the operation.** Use page loading when the page must pause, component loading when only a region must pause, and button loading when only that action must pause. Do not block unrelated work or mechanically combine control layers.
2. **Do not repeat UI blocking.** Once effective page/component loading blocks an operation, do not bind the same busy state to descendant loading/disabled props for the same purpose. When button loading already blocks activation, do not also bind that state to disabled.
3. **Do not repeat established guarantees in handlers.** Inspect actual templates, callers, and contracts before adding null checks, busy guards, or silent returns. Reuse guarantees already enforced at entry points. A type annotation or assumption about callers alone does not establish a runtime guarantee.
4. **Inspect shared blocking before adding locks.** Multiple buttons, keyboard paths, automatic triggers, or programmatic callers do not by themselves justify mutual exclusion. Check whether existing shared control already prevents overlap. Close actual interaction gaps first; retain code-level exclusion only for a verified reentry path that existing control cannot cover.
5. **Preserve independent business restrictions.** Loading controls an operation in progress; business disabled conditions control eligibility. Keep both when they enforce different conditions, without repeating the busy condition in each control.
6. **Do not default ordinary queries to race management.** Prefer shared loading to pause search, filters, and pagination when that satisfies the required behavior. Add cancellation, request sequences, or stale-response checks only for actual overlap or cancellation requirements. A controller must have a usable cancellation owner, not be created and discarded merely to provide a signal. When race protection is necessary, preserve result/loading ownership and distinguish cancellation from failure.
7. **Do not mechanically add lifecycle flags.** An asynchronous request alone does not justify active/disposed/isMounted checks in success, catch, and finally. Keep minimal invalidation protection at a concrete stale side effect, such as opening a window, navigating, submitting after a dialog, or updating shared state; manage cancellable uploads or long tasks when required.
8. **Report ordinary failures once.** Use the project's existing toast/Message through the responsible feedback owner. Do not invent persistent error strings, panels, or retry branches without a product requirement, or repeat one failure through several layers or both toast and page text. Real business states such as unavailable access, no data, enrollment status, or a review rejection may remain visible.
9. **Require a reason for recovery actions.** Failure alone does not justify clearing existing data, retrying, refreshing, or resubmitting. Use verified conflict, changed-state, uncertain-outcome, or recovery contracts to decide the required action; preserve current input and data when no such action is required.
10. **Preserve necessary handling and restoration.** Removing redundant defense does not authorize removing required business validation, try/catch, or finally restoration. Follow the existing exception contract, including deliberate propagation and documented cancellation handling. Do not turn a preference for less code into unhandled failures or stuck loading.

## Shared Template and Example Context

Unless a scenario states otherwise, its TypeScript uses this shared template. Later scenarios show business logic only; UI differences are shown where they are the subject of the example.

```vue
<template>
  <cx-spin :loading="loading" mode="page">
    <task-filter @search="loadTasks" />
    <task-list :tasks="tasks" />
    <task-pagination @change="loadTasks" />
    <template v-if="task">
      <el-button @click="save(task)">保存</el-button>
      <task-form :model="task" />
      <el-button @click="save(task)">保存</el-button>
    </template>
  </cx-spin>
</template>
```

For these examples, the actual loading implementation has been verified to block all relevant interaction paths in the covered region. Search, pagination, editing, and both save buttons are covered; save controls exist only with a task and pass that task directly. There are no other programmatic/timer callers or pending triggers that bypass the control, and no requirement to keep querying while loading. A visual spinner or overlay alone does not prove these conditions in another implementation; inspect its behavior and callers rather than adding duplicate restrictions by default.

The page owns feedback through its existing `Message` API without upstream duplication. No persistent failure UI, automatic recovery, stale side-effect suppression, or request cancellation is required unless a scenario says so. Request functions can reject. The owner supplies the API functions, types, params, and refs, and Vue APIs have verified auto-import coverage. Examples omit nonessential comments under the skill's presentation policy.

## Shared Business Implementations

These are the positive implementations reused by the numbered scenarios. They belong to the same owner as the shared template, not a new utility module. A scenario replaces only the named handler or control; do not combine its negative variant with the baseline. The complete try/catch/finally stays visible here so reuse does not hide failure ownership.

### Shared Save Implementation

```ts
const save = async (currentTask: TaskDetail) => {
  loading.value = true
  try {
    await saveTask(currentTask.id, currentTask)
    Message.success('保存成功')
  } catch (error) {
    Message.error(error.message)
  } finally {
    loading.value = false
  }
}
```

### Shared Query Implementation

```ts
const loadTasks = async () => {
  loading.value = true
  try {
    const { data } = await getTasks(params)
    tasks.value = data.records
  } catch (error) {
    Message.error(error.message)
  } finally {
    loading.value = false
  }
}
```

## Scenario 1: Match the Blocking Scope to the Requirement

This scenario uses a separate download action: only repeated download activation must pause, and the other page regions remain usable. It does not use the shared page-wide loading requirement.

**Positive example:**

```vue
<div>
  <task-information />
  <el-button :loading="downloading" @click="download">下载</el-button>
  <notice-list />
</div>
```

**Negative example:**

The whole page is blocked for an operation that only requires button control.

```vue
<cx-spin :loading="downloading" mode="page">
  <task-information />
  <el-button @click="download">下载</el-button>
  <notice-list />
</cx-spin>
```

## Scenario 2: Do Not Repeat UI Restrictions

Use the shared template. These fragments replace controls inside its existing task branch; the page loading already blocks them.

**Positive example:**

```vue
<task-form :model="task" />
<el-button @click="save(task)">保存</el-button>
```

**Negative example:**

```vue
<task-form :model="task" :disabled="loading" />
<el-button :loading="loading" :disabled="loading" @click="save(task)">
  保存
</el-button>
```

The same rule applies when button loading is the only blocking layer, with verified activation blocking:

**Positive example:**

```vue
<el-button :loading="saving" @click="save">保存</el-button>
```

**Negative example:**

```vue
<el-button :loading="saving" :disabled="saving" @click="save">
  保存
</el-button>
```

## Scenario 3: Use Guarantees Visible at the Entry Point

Use the shared template. Its task branch and direct argument supply the task; its loading blocks further activation. The verified caller set contains no bypass.

**Positive example:**

Use the [shared save implementation](#shared-save-implementation) unchanged; it already preserves handling and restoration.

**Negative example:**

Both checks repeat guarantees already visible in the template and verified call graph.

```ts
const save = async (currentTask: TaskDetail) => {
  if (!currentTask) return
  if (loading.value) return
  loading.value = true
  try {
    await saveTask(currentTask.id, currentTask)
    Message.success('保存成功')
  } catch (error) {
    Message.error(error.message)
  } finally {
    loading.value = false
  }
}
```

The parameter type alone is not the reason for removing the null check. Reassess actual control coverage when callers change; do not add hypothetical defenses for callers that do not exist.

## Scenario 4: Several Entry Points Can Share One Guarantee

Use the shared template with both save buttons. They are blocked together by the same page loading.

**Positive example:**

Use the [shared save implementation](#shared-save-implementation) unchanged; it already preserves handling and restoration.

**Negative example:**

An additional lock repeats the existing blocking merely because there are two buttons.

```ts
let saving = false
const save = async (currentTask: TaskDetail) => {
  if (saving) return
  saving = true
  loading.value = true
  try {
    await saveTask(currentTask.id, currentTask)
    Message.success('保存成功')
  } catch (error) {
    Message.error(error.message)
  } finally {
    saving = false
    loading.value = false
  }
}
```

A real caller outside shared control may require exclusion. Determine that from the caller's actual behavior and existing coordination, not its label as a keyboard, automatic, or programmatic source.

## Scenario 5: Keep a Separate Business Restriction

Use the shared template, adding `canSave` for an independent form-eligibility requirement. The fragments below replace a save button inside its task branch.

**Positive example:**

```vue
<el-button :disabled="!canSave" @click="save(task)">保存</el-button>
```

**Negative example:**

```vue
<el-button :disabled="loading || !canSave" @click="save(task)">
  保存
</el-button>
```

Remove the repeated busy condition, not the independent `!canSave` condition. Removing the eligibility restriction entirely would also be incorrect: page loading does not enforce form eligibility.

## Scenario 6: Keep Ordinary Queries Direct

Use the shared template. Querying pauses search and pagination, and no overlapping query or cancellation requirement exists.

**Positive example:**

Use the [shared query implementation](#shared-query-implementation) unchanged; it already preserves data, feedback ownership, and restoration.

**Negative example:**

Assume the API supports an optional signal. The cancellation machinery is unnecessary under the same requirements and shared blocking.

```ts
let request: AbortController | undefined
const loadTasks = async () => {
  request?.abort()
  const current = new AbortController()
  request = current
  loading.value = true
  try {
    const { data } = await getTasks(params, current.signal)
    if (current.signal.aborted) return
    tasks.value = data.records
  } catch (error) {
    if (current.signal.aborted) return
    Message.error(error.message)
  } finally {
    if (!current.signal.aborted) loading.value = false
  }
}
onScopeDispose(() => request?.abort())
```

Continuous search that must remain interactive, overlapping refreshes, or cancellable uploads have different requirements. Use necessary race/cancellation protection there, including loading ownership and cancellation handling. Do not retain a required signal parameter solely to make ordinary callers create and discard a controller.

## Scenario 7: Do Not Mechanically Track Component Survival

Use the shared template. The request only updates component-private data; no stale window opening, navigation, shared-state mutation, or suppression of post-navigation feedback is required.

**Positive example:**

Use the [shared query implementation](#shared-query-implementation) unchanged; it already preserves data, feedback ownership, and restoration.

**Negative example:**

```ts
let active = true
const loadTasks = async () => {
  loading.value = true
  try {
    const { data } = await getTasks(params)
    if (!active) return
    tasks.value = data.records
  } catch (error) {
    if (active) Message.error(error.message)
  } finally {
    if (active) loading.value = false
  }
}
onScopeDispose(() => {
  active = false
})
```

Keep focused invalidation checks when required to prevent opening a window after departure, submitting after a stale dialog, or changing still-active shared state. Those responsibilities do not justify copying survival checks into every asynchronous stage.

## Scenario 8: Report an Ordinary Failure Once

Use the shared template. The page owns feedback and has no persistent failure-panel requirement.

**Positive example:**

Use the [shared query implementation](#shared-query-implementation) unchanged; it already preserves data, feedback ownership, and restoration.

**Negative example:**

The same ordinary failure becomes both a toast and extra persistent page state.

```ts
const errorMessage = ref('')
const loadTasks = async () => {
  loading.value = true
  errorMessage.value = ''
  try {
    const { data } = await getTasks(params)
    tasks.value = data.records
  } catch (error) {
    errorMessage.value = error.message
    Message.error(error.message)
  } finally {
    loading.value = false
  }
}
```

This negative version also adds the following panel to the shared HTML:

```vue
<el-alert
  v-if="errorMessage"
  :title="errorMessage"
  :closable="false"
  type="error"
/>
```

Removing the toast alone does not justify the unsolicited persistent panel. A requested initial-load failure view or lasting recovery entry may need failure state; business states such as review rejection or enrollment eligibility may also remain visible. Ordinary exceptions do not automatically create either requirement.

## Scenario 9: Do Not Add Recovery to Every Catch

Use the shared template. Save failure requires feedback and preservation of the form, with no verified need to clear or refresh data.

**Positive example:**

Use the [shared save implementation](#shared-save-implementation) unchanged; it already preserves handling and restoration.

**Negative example:**

Assume `loadTasks` is the locally handled query shown above. Clearing the detail and refreshing after every error has no recovery contract here.

```ts
const save = async (currentTask: TaskDetail) => {
  loading.value = true
  try {
    await saveTask(currentTask.id, currentTask)
    Message.success('保存成功')
  } catch (error) {
    task.value = undefined
    Message.error(error.message)
    await loadTasks()
  } finally {
    loading.value = false
  }
}
```

Capacity or eligibility conflicts, version conflicts, uncertain submission outcomes, and upload-success/registration-failure workflows can require specific recovery. Follow their verified contracts rather than converting every catch into a refresh, retry, or resubmission.

## Scenario 10: Keep Required Handling and Restoration

Use the shared template. The request can reject, and page loading must end on both success and failure.

**Positive example:**

Use the [shared save implementation](#shared-save-implementation) unchanged; it already preserves handling and restoration.

**Negative example:**

A failed request has no feedback and leaves page loading active.

```ts
const save = async (currentTask: TaskDetail) => {
  loading.value = true
  await saveTask(currentTask.id, currentTask)
  Message.success('保存成功')
  loading.value = false
}
```

Keep genuinely required business validation and feedback/propagation contracts as well. User cancellation and request cancellation follow their verified contracts instead of becoming ordinary failure toasts.

## Scenario 11: Protect an Actual Overlapping Search

This scenario replaces the shared template's blocking requirement: live search must stay interactive while requests run, and the latest keyword must own results and loading. The request cannot be cancelled. `requestId` belongs to this page instance; it is not module-level shared state. This verified requirement justifies sequencing.

**Positive example:**

```ts
let requestId = 0
const searchTasks = async (keyword: string) => {
  const currentRequest = ++requestId
  loading.value = true
  try {
    const { data } = await getTasks({ keyword })
    if (currentRequest !== requestId) return
    tasks.value = data.records
  } catch (error) {
    if (currentRequest === requestId) Message.error(error.message)
  } finally {
    if (currentRequest === requestId) loading.value = false
  }
}
```

**Negative example:**

Removing all sequencing here lets an old response replace the latest results, report an obsolete failure, or clear loading while the latest request is pending:

```ts
const searchTasks = async (keyword: string) => {
  loading.value = true
  try {
    const { data } = await getTasks({ keyword })
    tasks.value = data.records
  } catch (error) {
    Message.error(error.message)
  } finally {
    loading.value = false
  }
}
```

This exception does not change Scenario 6: its verified shared control prevents overlap, so it keeps the direct query.

## Scenario 12: Guard a Concrete Stale Side Effect

This separate action must not open a task window after the page has been left. It does not require suppressing ordinary failure feedback or every private ref assignment. Vue APIs are auto-imported, `getTaskUrl` can reject, and the page remains the single feedback owner. The lifetime flag belongs to the current setup execution.

**Positive example:**

```ts
let active = true
onScopeDispose(() => {
  active = false
})
const openTask = async (currentTask: TaskDetail) => {
  try {
    const url = await getTaskUrl(currentTask.id)
    if (!active) return
    openTaskWindow(url)
  } catch (error) {
    Message.error(error.message)
  }
}
```

**Negative example:**

```ts
const openTask = async (currentTask: TaskDetail) => {
  try {
    const url = await getTaskUrl(currentTask.id)
    openTaskWindow(url)
  } catch (error) {
    Message.error(error.message)
  }
}
```

The single check protects the required side effect. Its necessity does not justify copying `active` checks into unrelated success/catch/finally stages.

## Review Checklist

- Identify actual callers and existing shared blocking before deciding which protection is missing.
- Verify the relevant interaction paths, not merely the presence of a spinner or overlay.
- Reuse effective loading without repeated descendant loading/disabled props, busy/null guards, or independent locks for the same guarantee.
- Do not infer concurrency from the number or names of entry points; preserve exclusion for actual uncovered reentry paths.
- Keep independent business restrictions while removing repeated busy conditions.
- Ordinary queries use direct loading control unless actual requirements justify cancellation, sequences, or stale-response checks.
- Lifecycle checks protect concrete stale side effects; controllers have usable cancellation ownership.
- Ordinary failures are reported once by the existing feedback owner; persistent failure UI has a product requirement.
- Clearing, retries, refreshes, and resubmissions each have a verified recovery reason.
- Necessary business checks, exception handling, and state restoration remain intact. Apply Rule 5 for parameter/validation ownership.
