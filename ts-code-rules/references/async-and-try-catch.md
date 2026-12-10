# Async and Try/Catch

Owns Core Rule 8.

## Mandatory Rules

1. Prefer `await` to `.then()` for ordinary asynchronous flow. A necessary condition for requiring try/catch around await is that the awaited operation can throw synchronously or reject its promise. If its implementation or documented contract confirms that neither can occur, do not use try/catch solely for that await. A success-only result type or the absence of observed failures does not establish this guarantee. When failure is possible or unverified, the await must be inside a try block with a catch in its current function, or in the module for top-level await. This includes return await and awaits inside conditions. A caller's catch or try/finally without catch is insufficient. Related awaits in one cohesive flow may share one try/catch. Keep any catch needed for other statements that can throw.
2. When catch is required by the failure condition above, choose meaningful handling according to the operation's failure contract: use the existing feedback or recovery path when this layer owns the failure, or rethrow when failure must reach the caller. Avoid empty catches in ordinary code and examples. Allow one only when a verified contract explicitly permits ignoring the failure and an adjacent comment explains why; absence of local handling alone is insufficient. Do not invent reporting, duplicate existing feedback, or add recovery merely to fill a catch. Rethrow-only catches remain valid and must not be removed as redundant while the failure condition holds.
3. Under this skill's guaranteed caught-error message contract, read `error.message` directly without `instanceof Error`, `typeof`, or fallback branches. This is a skill contract, not a general JavaScript guarantee; report actual compiler or upstream-contract conflicts rather than silently changing the rule.

## Scenario 1: Keep Try/Catch with Meaningful Failure Handling

Shared context: the owner supplies the candidate bindings and request functions. Requests can throw or reject unless a scenario explicitly verifies otherwise. `Message` is the page's single feedback owner; lower layers that propagate errors do not toast. The skill's caught-error message contract applies, subject to reporting actual TypeScript configuration conflicts. The paired fragments replace the same operation, not the entire application.

Assume `getCandidate` can throw or reject and this page owns failure feedback through its existing `Message` API. Lack of local handling does not make the operation non-throwing. Examples using `Message.error` below assume the same feedback ownership without duplicate reporting upstream.

**Positive example:**

```ts
try {
  const candidate = await getCandidate(candidateId)
  detail.value = candidate
} catch (error) {
  Message.error(error.message)
}
```

**Negative example:**

Do not omit the catch merely because the caller could handle failures:

```ts
const candidate = await getCandidate(candidateId)
detail.value = candidate
```

Do not replace ordinary sequential flow with a then chain:

```ts
getCandidate(candidateId).then((candidate) => {
  detail.value = candidate
})
```

## Scenario 2: Share a Catch across Related Awaits

**Positive example:**

```ts
try {
  const profile = await fetchCandidateProfile(candidateId)
  const permissions = await fetchCandidatePermissions(profile.roleId)
} catch (error) {
  Message.error(error.message)
}
```

One cohesive flow does not require a separate wrapper for each await. Each await that can throw or reject must remain within the current function's try block; a catch outside a callback does not protect an await inside that callback.

**Negative example:**

The second rejection escapes the local handler:

```ts
let profile: CandidateProfile
try {
  profile = await fetchCandidateProfile(candidateId)
} catch (error) {
  Message.error(error.message)
  return
}
const permissions = await fetchCandidatePermissions(profile.roleId)
```

These are function-body excerpts; the returned profile is used for the dependent permission request in both versions.

## Scenario 3: Preserve the Caller's Failure Contract

**Positive example:**

When the caller must receive the save result or failure, retain return await and rethrow from catch:

```ts
const submitCandidate = async (): Promise<Candidate> => {
  try {
    return await saveCandidate(buildCandidatePayload(form))
  } catch (error) {
    throw error
  }
}
```

An empty catch consumes the rejection. Missing local handling is not permission to discard a failure; preserve propagation when the caller owns it. Ignoring a failure is a documented exception only when the verified contract allows it.

**Negative example:**

This version silently resolves on failure and breaks the required `Promise<Candidate>` contract:

```ts
const submitCandidate = async (): Promise<Candidate> => {
  try {
    return await saveCandidate(buildCandidatePayload(form))
  } catch (error) {}
}
```

## Scenario 4: Read the Guaranteed Message Directly

**Positive example:**

```ts
try {
  await saveCandidate(payload)
} catch (error) {
  Message.error(error.message)
}
```

**Negative example:**

```ts
try {
  await saveCandidate(payload)
} catch (error) {
  Message.error(error instanceof Error ? error.message : '保存失败')
}
```

## Scenario 5: Omit Try/Catch for a Verified Non-Throwing Operation

Assume the implementation of `readCachedCandidate` has been verified to always fulfill, including cache misses, without synchronous throws or promise rejection. The following state assignment also needs no exception handling.

**Positive example:**

```ts
const candidate = await readCachedCandidate(candidateId)
detail.value = candidate
```

**Negative example:**

Do not add an unreachable catch merely because this verified operation is asynchronous:

```ts
try {
  const candidate = await readCachedCandidate(candidateId)
  detail.value = candidate
} catch (error) {
  Message.error(error.message)
}
```

## Scenario 6: Catch Inside the Asynchronous Callback

The owner registers an async listener with `onCandidateSelected`; registration itself does not await the callback. The existing page feedback owner handles callback failure.

**Positive example:**

```ts
onCandidateSelected(async (candidateId) => {
  try {
    detail.value = await getCandidate(candidateId)
  } catch (error) {
    Message.error(error.message)
  }
})
```

**Negative example:**

```ts
try {
  onCandidateSelected(async (candidateId) => {
    detail.value = await getCandidate(candidateId)
  })
} catch (error) {
  Message.error(error.message)
}
```

## Review Checklist

- Verify whether the awaited operation can throw or reject. Operations confirmed to do neither do not use try/catch solely for await; do not infer this guarantee from result types or observed success.
- Every await with possible or unverified failure uses try/catch in its current function or top-level module, including return await and condition awaits. Preserve catches required by other throwing statements.
- Ordinary catches perform meaningful handling or preserve failure propagation; empty catches require a verified ignore contract and an adjacent explanation. Examples avoid empty catches unless that exception is the topic.
- Rethrow-only catches remain valid when the failure condition holds; related awaits may share one catch without unnecessary nesting.
- Catch behavior preserves the intended failure contract without invented reporting or recovery.
- Caught messages are read directly; actual typing or upstream-contract conflicts are reported.
