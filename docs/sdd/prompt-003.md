Sprint View
===========

* Should be able to use http://localhost:8500/project/halo/sprint/sprint-26 to
  view the details for a specific sprint.
* Should be able to use http://localhost:8500/project/halo/sprint/--curr-- to
  view the details for the current in-progress sprint.
* Should be able to use http://localhost:8500/project/halo/sprint/--next-- to
  view the details for the coming sprint for planning.
* None of these URLs should be a redirect because a user may want to bookmark
  these URLs to always get the current or next sprint.
