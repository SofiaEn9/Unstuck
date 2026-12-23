-- Subscriber administration is available only to the server role.
grant update, delete on table public.newsletter_subscribers to service_role;
