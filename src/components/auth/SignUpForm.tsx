"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signUpWithEmail, signInWithGoogle } from "@/components/auth/actions";

const schema = z
  .object({
    email: z.string().email("유효한 이메일을 입력하세요."),
    password: z.string().min(8, "비밀번호는 8자 이상이어야 합니다."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "비밀번호가 일치하지 않습니다.",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof schema>;

export function SignUpForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isGooglePending, startGoogleTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = (values: FormValues) => {
    setServerError(null);
    startTransition(async () => {
      const result = await signUpWithEmail(values.email, values.password);
      if ("error" in result) {
        setServerError(result.error);
      } else {
        setSuccess(true);
      }
    });
  };

  const handleGoogle = () => {
    startGoogleTransition(async () => {
      await signInWithGoogle();
    });
  };

  if (success) {
    return (
      <div className="border border-(--color-border) bg-white p-6 text-center">
        <p className="text-sm font-medium text-(--color-foreground)">
          이메일을 확인해 주세요.
        </p>
        <p className="mt-1 text-xs text-(--color-muted)">
          가입 확인 링크가 발송되었습니다.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {/* 이메일 */}
      <div className="space-y-1">
        <label
          htmlFor="email"
          className="block text-sm font-medium text-(--color-foreground)"
        >
          이메일
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          {...register("email")}
          className="w-full rounded-none border border-(--color-border) bg-white px-3 py-2 text-sm focus:border-(--color-accent) focus:outline-none"
          placeholder="name@example.com"
        />
        {errors.email && (
          <p className="text-xs text-(--color-negative)">
            {errors.email.message}
          </p>
        )}
      </div>

      {/* 비밀번호 */}
      <div className="space-y-1">
        <label
          htmlFor="password"
          className="block text-sm font-medium text-(--color-foreground)"
        >
          비밀번호
        </label>
        <input
          id="password"
          type="password"
          autoComplete="new-password"
          {...register("password")}
          className="w-full rounded-none border border-(--color-border) bg-white px-3 py-2 text-sm focus:border-(--color-accent) focus:outline-none"
          placeholder="8자 이상"
        />
        {errors.password && (
          <p className="text-xs text-(--color-negative)">
            {errors.password.message}
          </p>
        )}
      </div>

      {/* 비밀번호 확인 */}
      <div className="space-y-1">
        <label
          htmlFor="confirmPassword"
          className="block text-sm font-medium text-(--color-foreground)"
        >
          비밀번호 확인
        </label>
        <input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          {...register("confirmPassword")}
          className="w-full rounded-none border border-(--color-border) bg-white px-3 py-2 text-sm focus:border-(--color-accent) focus:outline-none"
          placeholder="비밀번호 재입력"
        />
        {errors.confirmPassword && (
          <p className="text-xs text-(--color-negative)">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      {/* 서버 에러 */}
      {serverError && (
        <p className="text-xs text-(--color-negative)">{serverError}</p>
      )}

      {/* 회원가입 버튼 */}
      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-none bg-(--color-foreground) px-4 py-2 text-sm font-medium text-white hover:bg-foreground/90 disabled:opacity-50"
      >
        {isPending ? "처리 중..." : "회원가입"}
      </button>

      {/* 구분선 */}
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-(--color-border)" />
        <span className="text-xs text-(--color-muted)">또는</span>
        <div className="h-px flex-1 bg-(--color-border)" />
      </div>

      {/* Google 로그인 */}
      <button
        type="button"
        onClick={handleGoogle}
        disabled={isGooglePending}
        className="w-full rounded-none border border-(--color-border) bg-white px-4 py-2 text-sm font-medium text-(--color-foreground) hover:bg-(--color-surface) disabled:opacity-50"
      >
        {isGooglePending ? "처리 중..." : "Google로 계속하기"}
      </button>
    </form>
  );
}
