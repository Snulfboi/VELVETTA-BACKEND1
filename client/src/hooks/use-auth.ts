import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { apiFetch, parseWithLogging, setToken, removeToken, getToken } from "@/lib/api";
import { useLocation } from "wouter";
import { useEffect } from "react";

export function useAuth() {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  useEffect(() => {
    const handleAuthExpired = () => {
      queryClient.setQueryData([api.auth.me.path], null);
      setLocation("/login");
    };
    window.addEventListener("auth-expired", handleAuthExpired);
    return () => window.removeEventListener("auth-expired", handleAuthExpired);
  }, [queryClient, setLocation]);

  const { data: user, isLoading } = useQuery({
    queryKey: [api.auth.me.path],
    queryFn: async () => {
      if (!getToken()) return null;
      
      const res = await apiFetch(api.auth.me.path);
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch user");
      
      const data = await res.json();
      return parseWithLogging(api.auth.me.responses[200], data, "auth.me");
    },
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 mins
  });

  const loginMutation = useMutation({
    mutationFn: async (credentials: typeof api.auth.login.input._type) => {
      const validated = api.auth.login.input.parse(credentials);
      const res = await fetch(api.auth.login.path, {
        method: api.auth.login.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });

      if (!res.ok) {
        if (res.status === 401) throw new Error("Invalid credentials");
        throw new Error("Login failed");
      }

      const data = await res.json();
      const parsed = parseWithLogging(api.auth.login.responses[200], data, "auth.login");
      return parsed;
    },
    onSuccess: (data) => {
      setToken(data.token);
      queryClient.setQueryData([api.auth.me.path], data.user);
      setLocation("/dashboard");
    },
  });

  const logout = () => {
    removeToken();
    queryClient.setQueryData([api.auth.me.path], null);
    setLocation("/login");
  };

  return {
    user,
    isLoading,
    login: loginMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
    logout,
  };
}
