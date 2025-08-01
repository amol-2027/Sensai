import { industries } from "@/data/industries";
import { getUserOnboardingStatus } from "@/actions/user";
import { redirect } from "next/navigation";
import OnboardingForm from "./_components/onboarding-form";

const OnboardingPage = async () => {
  try {
    const { isOnboarded } = await getUserOnboardingStatus();
    if (isOnboarded) {
      redirect("/dashboard");
    }

    return (
      <main>
        <OnboardingForm industries={industries} />
      </main>
    );
  } catch (error) {
    console.error("Onboarding error:", error);
    // Show onboarding form even if there's an error
    return (
      <main>
        <OnboardingForm industries={industries} />
      </main>
    );
  }
};

export default OnboardingPage;
