-- Messages keep the minute they were sent, as the owner wants to see it. Seconds are still dropped.
alter table private.messages alter column sent_at set default date_trunc('minute', now());
