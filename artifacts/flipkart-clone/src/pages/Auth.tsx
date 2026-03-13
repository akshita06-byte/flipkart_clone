import { Layout } from "@/components/layout/Layout";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLogin, useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const loginMutation = useLogin({
    mutation: {
      onSuccess: () => {
        toast({ title: "Logged in successfully" });
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setLocation("/");
      },
      onError: (err: any) => {
        toast({ title: err?.response?.data?.error || "Login failed", variant: "destructive" });
      }
    }
  });

  const registerMutation = useRegister({
    mutation: {
      onSuccess: () => {
        toast({ title: "Registered successfully" });
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setLocation("/");
      },
      onError: (err: any) => {
        toast({ title: err?.response?.data?.error || "Registration failed", variant: "destructive" });
      }
    }
  });

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onLoginSubmit = (data: LoginFormValues) => {
    loginMutation.mutate({ data });
  };

  const onRegisterSubmit = (data: RegisterFormValues) => {
    registerMutation.mutate({ data });
  };

  return (
    <Layout>
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="w-full max-w-[850px] bg-white rounded-sm shadow-md overflow-hidden flex flex-col md:flex-row h-full min-h-[528px]">
          
          {/* Left Panel (Branding) */}
          <div className="bg-primary p-10 text-white flex flex-col justify-between md:w-[40%] shrink-0">
            <div>
              <h2 className="text-3xl font-semibold mb-4 tracking-wide">
                {isLogin ? "Login" : "Looks like you're new here!"}
              </h2>
              <p className="text-white/80 text-lg leading-relaxed">
                {isLogin 
                  ? "Get access to your Orders, Wishlist and Recommendations" 
                  : "Sign up with your details to get started"}
              </p>
            </div>
            <div className="hidden md:flex justify-center mt-8">
              <img src={`${import.meta.env.BASE_URL}images/empty-cart.png`} className="w-48 opacity-20 mix-blend-screen" alt="Decor" />
            </div>
          </div>

          {/* Right Panel (Forms) */}
          <div className="p-8 md:p-12 flex-1 relative bg-white">
            {isLogin ? (
              <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="flex flex-col h-full">
                <div className="space-y-6 flex-1">
                  <div className="relative">
                    <input 
                      {...loginForm.register("email")}
                      type="email"
                      className="w-full border-b border-gray-300 py-2 focus:border-primary outline-none transition-colors peer bg-transparent"
                      placeholder="Enter Email"
                    />
                    {loginForm.formState.errors.email && (
                      <span className="text-red-500 text-xs absolute -bottom-4 left-0">{loginForm.formState.errors.email.message}</span>
                    )}
                  </div>

                  <div className="relative pt-2">
                    <input 
                      {...loginForm.register("password")}
                      type="password"
                      className="w-full border-b border-gray-300 py-2 focus:border-primary outline-none transition-colors peer bg-transparent"
                      placeholder="Enter Password"
                    />
                    {loginForm.formState.errors.password && (
                      <span className="text-red-500 text-xs absolute -bottom-4 left-0">{loginForm.formState.errors.password.message}</span>
                    )}
                  </div>

                  <div className="text-xs text-muted-foreground leading-relaxed pt-4">
                    By continuing, you agree to FlipStore's <span className="text-primary font-medium cursor-pointer">Terms of Use</span> and <span className="text-primary font-medium cursor-pointer">Privacy Policy</span>.
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  <button 
                    type="submit" 
                    disabled={loginMutation.isPending}
                    className="w-full bg-[#fb641b] text-white py-3 font-medium rounded-sm shadow-sm hover:shadow-md transition-shadow disabled:opacity-50"
                  >
                    {loginMutation.isPending ? "Logging in..." : "Login"}
                  </button>

                  <div className="text-center text-sm font-medium mt-auto pt-8">
                    <button type="button" onClick={() => setIsLogin(false)} className="text-primary hover:underline">
                      New to FlipStore? Create an account
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="flex flex-col h-full">
                <div className="space-y-6 flex-1">
                  <div className="relative">
                    <input 
                      {...registerForm.register("name")}
                      type="text"
                      className="w-full border-b border-gray-300 py-2 focus:border-primary outline-none transition-colors peer bg-transparent"
                      placeholder="Enter Full Name"
                    />
                    {registerForm.formState.errors.name && (
                      <span className="text-red-500 text-xs absolute -bottom-4 left-0">{registerForm.formState.errors.name.message}</span>
                    )}
                  </div>

                  <div className="relative pt-2">
                    <input 
                      {...registerForm.register("email")}
                      type="email"
                      className="w-full border-b border-gray-300 py-2 focus:border-primary outline-none transition-colors peer bg-transparent"
                      placeholder="Enter Email"
                    />
                    {registerForm.formState.errors.email && (
                      <span className="text-red-500 text-xs absolute -bottom-4 left-0">{registerForm.formState.errors.email.message}</span>
                    )}
                  </div>

                  <div className="relative pt-2">
                    <input 
                      {...registerForm.register("password")}
                      type="password"
                      className="w-full border-b border-gray-300 py-2 focus:border-primary outline-none transition-colors peer bg-transparent"
                      placeholder="Enter Password"
                    />
                    {registerForm.formState.errors.password && (
                      <span className="text-red-500 text-xs absolute -bottom-4 left-0">{registerForm.formState.errors.password.message}</span>
                    )}
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  <button 
                    type="submit" 
                    disabled={registerMutation.isPending}
                    className="w-full bg-[#fb641b] text-white py-3 font-medium rounded-sm shadow-sm hover:shadow-md transition-shadow disabled:opacity-50"
                  >
                    {registerMutation.isPending ? "Registering..." : "Continue"}
                  </button>

                  <div className="text-center text-sm font-medium mt-auto pt-8">
                    <button type="button" onClick={() => setIsLogin(true)} className="text-primary hover:underline bg-white w-full py-3 shadow-sm border border-gray-200 rounded-sm">
                      Existing User? Log in
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
