# Triage Labels

The skills speak in terms of five canonical triage roles. This file maps those roles to the actual label strings used in this repo's issue tracker.

| Label in mattpocock/skills | Label in our tracker | Meaning                                  |
| -------------------------- | -------------------- | ---------------------------------------- |
| `needs-triage`             | `needs-triage`       | Maintainer needs to evaluate this issue  |
| `needs-info`               | `needs-info`         | Waiting on reporter for more information |
| `ready-for-agent`          | `ready-for-agent`    | Fully specified, ready for an AFK agent  |
| `ready-for-human`          | `ready-for-human`    | Requires human implementation            |
| `wontfix`                  | `wontfix`            | Will not be actioned                     |

When a skill mentions a role (e.g. "apply the AFK-ready triage label"), use the corresponding label string from this table.

Edit the "Label in our tracker" column to match whatever vocabulary you actually use.

## Review labels

Pull requests use two more labels on top of the triage roles.

| Label                     | Meaning                                                          |
| ------------------------- | ---------------------------------------------------------------- |
| `ready-to-merge`          | Reviewed and green. A person merges it by hand.                  |
| `agent-changes-requested` | Review asked for changes. The agent that opened the PR fixes it. |

Pushing a new commit invalidates the review, so remove `ready-to-merge` when you push.

CI also adds `ready-for-human` to any pull request that changes verification config, so a person reviews it, and a person removes it.
