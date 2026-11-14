Add Tasks to Stories
====================

Requirements
------------

1. When visiting the backlog item URL, for example:
  http://localhost:8500/project/atoll/backlog-item/gh-227
  - you should be able to see the tasks associated with the story listed.
  - you should be able to add a task or multiple tasks easily
    (similar to how stories are added in the product backlog at
     http://localhost:8500/plan)
  - there should also be a "Bulk Add Tasks" button that allows you to provide
    text in a textarea and it splits each line out as a new task when submitting
    (this is the fast task entry option - it will not allow any fields to be
     set aside from the task title when doing it this way be the user will be
     able to edit the newly created tasks using the functionality above)
2. When using the API endpoint for tasks, for example:
  /api/v1/backlog-items/{backlogItemId}/tasks
  - you should be able to get all of the associated tasks when using GET
  - you should be able to add a task when using POST
3. When using the API endpoint for tasks, for example:
  /api/v1/tasks/{taskId}
  - you should be able to get the details for that specific task when using GET
  - you should be able to update the details for that specific task when using PUT
  - you should be able to delete a task when using DELETE
4. Tasks that are added automatically get assigned a friendlyId that has to be
   unique within a project (the user can edit afterwards but it has to still be
   unique within a project).  For example, a task associated with a backlog item
   that's a story with `s-123` as its friendlyId will get `s-123.01` (there
   cannot be more than 100 tasks associated with a story) assigned for the first
   task and `s-123.02` for the second.
5. Tasks are sorted visually by their `friendlyId`.
6. Tasks are associated with a `backlogitempart` so the UI elements to add tasks
   should be under each BacklogItemPartPanel and will enter an editable mode
   when then Edit button in the panel's menu is clicked.  Once again, this is
   similar to how the edit button in the Plan view works to toggle display of
   the "Add Story" and "Add Issue" buttons etc.

NOTE: There should be no linked-list type table for ranking of tasks- instead
the order is purely reliant on the `friendlyId`.  The reason for not requiring
the linked-list is twofold: we don't need the more dynamic re-ordering
capability that a backlog needs; we also don't expect there to be a lot of tasks
associated with a backlog item.
