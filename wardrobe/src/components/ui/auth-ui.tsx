"use client";

import * as React from "react";
import { useEffect, useId, useRef, useState } from "react";
import { Slot } from "@radix-ui/react-slot";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cva, type VariantProps } from "class-variance-authority";
import { Eye, EyeOff } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const DEFAULT_EDITORIAL_VIDEO = "/videos/gemini_generated_video_3657b913.mp4";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface TypewriterProps {
  text: string | string[];
  speed?: number;
  cursor?: string;
  loop?: boolean;
  deleteSpeed?: number;
  delay?: number;
  className?: string;
}

export function Typewriter({
  text,
  speed = 100,
  cursor = "|",
  loop = false,
  deleteSpeed = 50,
  delay = 1500,
  className,
}: TypewriterProps) {
  const [displayText, setDisplayText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [textArrayIndex, setTextArrayIndex] = useState(0);

  const textArray = Array.isArray(text) ? text : [text];
  const currentText = textArray[textArrayIndex] || "";

  useEffect(() => {
    if (!currentText) return;

    let pauseTimer: ReturnType<typeof setTimeout> | undefined;
    const timeout = setTimeout(
      () => {
        if (!isDeleting) {
          if (currentIndex < currentText.length) {
            setDisplayText((prev) => prev + currentText[currentIndex]);
            setCurrentIndex((prev) => prev + 1);
          } else if (loop) {
            pauseTimer = setTimeout(() => setIsDeleting(true), delay);
          }
        } else if (displayText.length > 0) {
          setDisplayText((prev) => prev.slice(0, -1));
        } else {
          setIsDeleting(false);
          setCurrentIndex(0);
          setTextArrayIndex((prev) => (prev + 1) % textArray.length);
        }
      },
      isDeleting ? deleteSpeed : speed,
    );

    return () => {
      clearTimeout(timeout);
      if (pauseTimer) clearTimeout(pauseTimer);
    };
  }, [
    currentIndex,
    isDeleting,
    currentText,
    loop,
    speed,
    deleteSpeed,
    delay,
    displayText,
    textArray.length,
  ]);

  return (
    <span className={className}>
      {displayText}
      <span className="animate-pulse" aria-hidden="true">
        {cursor}
      </span>
    </span>
  );
}

const labelVariants = cva(
  "text-xs font-medium tracking-[0.04em] text-foreground leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
);

const Label = React.forwardRef<
  React.ComponentRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & VariantProps<typeof labelVariants>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root ref={ref} className={cn(labelVariants(), className)} {...props} />
));
Label.displayName = LabelPrimitive.Root.displayName;

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-foreground underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-12 rounded-md px-6",
        icon: "h-8 w-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-md border border-input bg-background px-3.5 py-2.5 text-sm text-foreground transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, label, id: providedId, ...props }, ref) => {
    const generatedId = useId();
    const id = providedId ?? generatedId;
    const [showPassword, setShowPassword] = useState(false);

    const togglePasswordVisibility = () => setShowPassword((prev) => !prev);

    return (
      <div className="grid w-full items-center gap-2">
        {label && <Label htmlFor={id}>{label}</Label>}
        <div className="relative">
          <Input
            id={id}
            type={showPassword ? "text" : "password"}
            className={cn("pe-10", className)}
            ref={ref}
            {...props}
          />
          <button
            type="button"
            onClick={togglePasswordVisibility}
            className="absolute inset-y-0 end-0 flex h-full w-10 items-center justify-center text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    );
  },
);
PasswordInput.displayName = "PasswordInput";

export { PasswordInput };

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
      <path
        fill="currentColor"
        d="M21.8 12.23c0-.71-.06-1.4-.18-2.06H12v3.9h5.49a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.05-4.4 3.05-7.48Z"
      />
      <path
        fill="currentColor"
        d="M12 22c2.75 0 5.06-.91 6.75-2.47l-3.3-2.56c-.91.61-2.08.98-3.45.98-2.65 0-4.9-1.79-5.7-4.2H2.89v2.64A10 10 0 0 0 12 22Z"
      />
      <path
        fill="currentColor"
        d="M6.3 13.75a5.98 5.98 0 0 1 0-3.5V7.61H2.89a10 10 0 0 0 0 8.78l3.41-2.64Z"
      />
      <path
        fill="currentColor"
        d="M12 6.05c1.5 0 2.84.51 3.9 1.52l2.92-2.92C17.05 3.01 14.74 2 12 2A10 10 0 0 0 2.89 7.61l3.41 2.64c.8-2.41 3.05-4.2 5.7-4.2Z"
      />
    </svg>
  );
}

interface FormProps {
  onStatus: (message: string) => void;
  onSuccess?: () => void;
}

function SignInForm({ onStatus, onSuccess }: FormProps) {
  const handleSignIn = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    console.log("UI: Sign In form submitted");
    onStatus("Sign-in credentials submitted.");
    onSuccess?.();
  };

  return (
    <form onSubmit={handleSignIn} autoComplete="on" className="flex flex-col gap-7">
      <div className="flex flex-col items-start gap-2 text-left">
        <h1 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
          Sign in to your account
        </h1>
        <p className="text-balance text-sm text-muted-foreground">
          Enter your email below to access your private wardrobe.
        </p>
      </div>
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="signin-email">Email</Label>
          <Input
            id="signin-email"
            name="email"
            type="email"
            placeholder="name@example.com"
            required
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
          />
        </div>
        <PasswordInput
          id="signin-password"
          name="password"
          label="Password"
          required
          autoComplete="current-password"
          placeholder="Enter your password"
          enterKeyHint="done"
        />
        <Button type="submit" variant="default" className="mt-2 w-full">
          Sign In
        </Button>
      </div>
    </form>
  );
}

function SignUpForm({ onStatus, onSuccess }: FormProps) {
  const handleSignUp = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    console.log("UI: Sign Up form submitted");
    onStatus("Account details submitted.");
    onSuccess?.();
  };

  return (
    <form onSubmit={handleSignUp} autoComplete="on" className="flex flex-col gap-7">
      <div className="flex flex-col items-start gap-2 text-left">
        <h1 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
          Create an account
        </h1>
        <p className="text-balance text-sm text-muted-foreground">
          Enter your details below to join the house.
        </p>
      </div>
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="signup-name">Full Name</Label>
          <Input
            id="signup-name"
            name="name"
            type="text"
            placeholder="Adaeze Okafor"
            required
            autoComplete="name"
            enterKeyHint="next"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="signup-email">Email</Label>
          <Input
            id="signup-email"
            name="email"
            type="email"
            placeholder="name@example.com"
            required
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
          />
        </div>
        <PasswordInput
          id="signup-password"
          name="password"
          label="Password"
          required
          autoComplete="new-password"
          placeholder="Create a password"
          enterKeyHint="done"
        />
        <Button type="submit" variant="default" className="mt-2 w-full">
          Sign Up
        </Button>
      </div>
    </form>
  );
}

function AuthFormContainer({
  isSignIn,
  onToggle,
  tagline,
  onAuthenticated,
}: {
  isSignIn: boolean;
  onToggle: () => void;
  tagline: string;
  onAuthenticated?: () => void;
}) {
  const [status, setStatus] = useState<string | null>(null);

  const handleToggle = () => {
    setStatus(null);
    onToggle();
  };

  const handleGoogle = () => {
    console.log("UI: Google button clicked");
    setStatus("Google sign-in selected.");
    onAuthenticated?.();
  };

  return (
    <div className="mx-auto grid w-full max-w-[380px] gap-6">
      <p className="min-h-[1.25rem] text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
        <Typewriter key={tagline} text={tagline} speed={45} />
      </p>

      {isSignIn ? (
        <SignInForm onStatus={setStatus} onSuccess={onAuthenticated} />
      ) : (
        <SignUpForm onStatus={setStatus} onSuccess={onAuthenticated} />
      )}

      <div className="relative text-center text-xs uppercase tracking-[0.14em] after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
        <span className="relative z-10 bg-background px-3 text-muted-foreground">
          Or continue with
        </span>
      </div>

      <Button variant="outline" type="button" className="w-full" onClick={handleGoogle}>
        <GoogleMark />
        Continue with Google
      </Button>

      <div className="text-center text-sm text-muted-foreground">
        {isSignIn ? "Don't have an account?" : "Already have an account?"}{" "}
        <Button variant="link" className="h-auto p-0 pl-1 font-medium text-foreground" onClick={handleToggle}>
          {isSignIn ? "Sign up" : "Sign in"}
        </Button>
      </div>

      <p role="status" aria-live="polite" className="min-h-[1.25rem] text-center text-xs text-muted-foreground">
        {status ?? ""}
      </p>
    </div>
  );
}

export interface AuthContentProps {
  quote?: {
    text: string;
    author: string;
  };
}

export interface AuthUIProps {
  signInContent?: AuthContentProps;
  signUpContent?: AuthContentProps;
  videoSrc?: string;
  onAuthenticated?: () => void;
}

const defaultSignInContent: Required<AuthContentProps> = {
  quote: {
    text: "Atelier Access · Autumn / Winter",
    author: "Roar & Ridge",
  },
};

const defaultSignUpContent: Required<AuthContentProps> = {
  quote: {
    text: "Private Membership · New Season",
    author: "Roar & Ridge",
  },
};

export function AuthUI({
  signInContent = {},
  signUpContent = {},
  videoSrc = DEFAULT_EDITORIAL_VIDEO,
  onAuthenticated,
}: AuthUIProps) {
  const [isSignIn, setIsSignIn] = useState(true);
  const [startedSrc, setStartedSrc] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoStarted = startedSrc === videoSrc;

  const toggleForm = () => setIsSignIn((prev) => !prev);

  const finalSignInContent = {
    quote: { ...defaultSignInContent.quote, ...signInContent.quote },
  };
  const finalSignUpContent = {
    quote: { ...defaultSignUpContent.quote, ...signUpContent.quote },
  };
  const currentContent = isSignIn ? finalSignInContent : finalSignUpContent;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    const attemptPlay = () => {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    };
    attemptPlay();
  }, [videoSrc]);

  return (
    <div
      data-auth-theme=""
      className="grid min-h-screen w-full grid-cols-1 bg-background font-sans text-foreground md:grid-cols-2"
    >
      <style>{`
        input[type="password"]::-ms-reveal,
        input[type="password"]::-ms-clear {
          display: none;
        }
      `}</style>

      <div className="flex items-center justify-center bg-background px-6 py-12 sm:px-10 md:min-h-screen md:px-12 lg:px-16">
        <AuthFormContainer
          isSignIn={isSignIn}
          onToggle={toggleForm}
          tagline={currentContent.quote.text}
          onAuthenticated={onAuthenticated}
        />
      </div>

      <div className="bg-background px-6 pb-10 md:sticky md:top-0 md:h-screen md:p-0">
        <div className="relative h-[480px] w-full overflow-hidden rounded-lg bg-muted sm:h-[560px] md:h-full md:rounded-none">
          <video
            ref={videoRef}
            src={videoSrc}
            width={720}
            height={1280}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onPlaying={() => setStartedSrc(videoSrc)}
            aria-label="Fashion campaign video showcasing standing and sitting poses"
            className="h-full w-full object-cover object-[50%_18%]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-4 flex max-w-[44%] items-center justify-end sm:right-6 md:right-8 lg:right-12"
          >
            <span
              data-visible={videoStarted ? "true" : "false"}
              className="auth-video-brand-overlay select-none text-right"
            >
              Roar &amp; Ridge
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
