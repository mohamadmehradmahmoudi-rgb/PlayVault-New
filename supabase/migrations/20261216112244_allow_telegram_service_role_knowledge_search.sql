alter function public.pv_ai_search_knowledge(text, integer) security definer;
revoke all on function public.pv_ai_search_knowledge(text, integer) from public, anon;
grant execute on function public.pv_ai_search_knowledge(text, integer) to authenticated, service_role;
