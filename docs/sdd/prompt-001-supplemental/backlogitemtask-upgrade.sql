-- v1.4.0
create table backlogitemtask
(
    id character varying(32) not null,
    "backlogitemId" character varying(32) not null,
    "friendlyId" varchar(30),
    "title" varchar(80) not null,
    "hours" numeric(10,2),
    "status" character(1),
    "notes" text,
    "startedAt" timestamp with time zone,
    "finishedAt" timestamp with time zone,
    "createdAt" timestamp with time zone not null,
    "updatedAt" timestamp with time zone not null,
    "version" integer not null,
    constraint backlogitemtask_pkey primary key (id),
    constraint "backlogitemtask_backlogitemId_fkey" foreign key ("backlogitemId")
        references backlogitem (id) match simple
	    on update cascade
	    on delete no action
	    deferrable initially deferred
)
tablespace pg_default;

alter table backlogitemtask
    owner to atoll; -- change atoll to the heroku postgresql user account

create table backlogitemparttask
(
    id character varying(32) not null,
    "backlogitempartId" character varying(32) not null,
    "backlogitemtaskId" character varying(32) not null,
    "createdAt" timestamp with time zone not null,
    "updatedAt" timestamp with time zone not null,
    "version" integer not null,
    constraint backlogitemparttask_pkey primary key (id),
    constraint "backlogitemparttask_backlogitempartId_fkey" foreign key ("backlogitempartId")
        references backlogitempart (id) match simple
	    on update cascade
	    on delete cascade
	    deferrable initially deferred,
    constraint "backlogitemparttask_backlogitemtaskId_fkey" foreign key ("backlogitemtaskId")
        references backlogitemtask (id) match simple
	    on update cascade
	    on delete cascade
	    deferrable initially deferred
)
tablespace pg_default;

alter table backlogitemparttask
    owner to atoll; -- change atoll to the heroku postgresql user account
