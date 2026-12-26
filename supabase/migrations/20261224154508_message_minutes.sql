alter table private.messages alter column sent_at set default date_trunc('minute', now());
