-- La función del trigger no tiene que ser invocable por la API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
