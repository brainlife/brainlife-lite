# Publications

How Brainlife users find and browse publications: the views that list them and the ways to narrow those lists.

## Language

**My Publications**:
The publications the signed-in user authored, contributed to, or created.
_Avoid_: Mine, my research

**Public Publications**:
All non-removed publications visible to the community.
_Avoid_: Research page, all publications

**Removed publication**:
A publication marked as removed. It is hidden from both My Publications and Public Publications.
_Avoid_: Deleted publication

**Publication filters**:
The shared set of ways to narrow a list of publications: text search, sort order, and selections by author, tag, datatype, and app.
_Avoid_: Research filters

# Resources

Compute resources that projects run jobs on, and the settings an administrator can edit for them.

## Language

**Resource**:
A compute system registered with Brainlife that runs jobs for the projects it is shared with.
_Avoid_: Cluster, machine, server

**Resource type**:
Whether a Resource is an SSH Resource (a traditional HPC system reached over SSH) or an AWS Batch Resource. Fixed when the Resource is created.
_Avoid_: Kind, provider

**Resource administrator**:
A user allowed to edit a Resource. A Resource always has at least one.
_Avoid_: Owner, resource admin

**Login node**:
The host Brainlife connects to in order to run jobs on an SSH Resource, along with the account and shared working directory it uses there.
_Avoid_: Head node, connection

**Saved credential**:
A secret (an SSH private key or AWS access keys) that Brainlife holds for a Resource. Administrators can replace it but never read it back.
_Avoid_: Hidden key, stored password

**Resource environment**:
Key/value pairs added to every job that runs on a Resource.
_Avoid_: ENV, env vars

# Project data

How data enters a project and what it is called once it is there.

## Language

**Data object**:
One registered item of data in a project, of a single Datatype, belonging to a subject and optionally a session.
_Avoid_: Dataset, file

**Datatype**:
The kind of a Data object. It defines which files make up the object and how they are validated.
_Avoid_: Type, format

**Upload**:
Adding one new Data object to a project from local files. The user picks a Datatype, supplies that Datatype's files and the subject, and Brainlife validates them before the object is registered.
_Avoid_: Import, add data

**Project member**:
A user who is an administrator or member of a project. Only Project members can Upload.
_Avoid_: Contributor
