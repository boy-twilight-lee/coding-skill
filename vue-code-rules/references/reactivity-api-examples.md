# Reactivity API Examples

Owns Core Rule 13.

## Mandatory Rule

Use `ref` / `reactive` for ordinary business state such as lists, details, forms, and progress. Do not use `shallowRef` / `shallowReactive` for speculative performance optimization. Data coming from an API, read-only display, or whole-value replacement is not a reason to use a shallow API.

Consider `shallowRef` only when changes to a Vue component instance reference genuinely need to be watched. Do not add a watcher merely to justify using it.

## Scenario 1: Ordinary Business State

The owner supplies the business types, and Vue API auto-import coverage is verified.

**Positive example:**

```ts
const task = ref<StudentTaskDetail>()
const records = ref<StudentJoinedTask[]>([])
const progress = reactive({ completed: 0, total: 0 })
```

**Negative example:**

```ts
const task = shallowRef<StudentTaskDetail>()
const records = shallowRef<StudentJoinedTask[]>([])
const progress = shallowReactive({ completed: 0, total: 0 })
```

## Scenario 2: A Component Instance Reference That Needs Watching

The existing `task-editor` exposes `focus()`, and its public entry supplies `TaskEditorInstance`. The business requirement is to focus the new instance after the component mounts or its instance is replaced:

```vue
<task-editor ref="editorRef" />
```

```ts
const editorRef = shallowRef<TaskEditorInstance | null>(null)
watch(editorRef, (instance) => {
  if (instance) instance.focus()
}, { flush: 'post' })
```

This watches changes to the component instance reference, not business fields inside the component.
