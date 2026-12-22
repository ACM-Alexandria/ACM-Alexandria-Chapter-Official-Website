import LoginForm from "../components/auth/LoginForm";
import AuthLayout from "../components/auth/AuthLayout";
import usePageMeta from "../hooks/usePageMeta";

const LoginPage = () => {
  usePageMeta("login");
  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in to your ACM account to continue"
      panelTagline="Your community awaits, let's go."
      panelSub="Connect, learn, and grow with the Alexandria University ACM Student Chapter — your hub for tech events, workshops, and community."
      activeDot={0}
    >
      <LoginForm />
    </AuthLayout>
  );
};

export default LoginPage;
