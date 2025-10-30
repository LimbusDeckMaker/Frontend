import IdentityTabs from "@/components/detail/identity/IdentityTabs";

// SSG: 빌드 시점에 모든 identity 페이지 미리 생성
export async function generateStaticParams() {
  try {
    // manifest.json에서 모든 ID 목록 가져오기
    const manifestResponse = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api-cache/manifest.json`
    );
    
    if (!manifestResponse.ok) {
      console.warn('⚠️ Manifest not found, using empty params');
      return [];
    }

    const manifest = await manifestResponse.json();
    const identityIds = manifest.identity?.details || [];

    console.log(`🏛️ Generating ${identityIds.length} identity static pages`);

    return identityIds.map((id: number) => ({
      id: String(id),
    }));
  } catch (error) {
    console.error('❌ Error generating static params:', error);
    return [];
  }
}

export default function IdentityDetailPage() {
  return (
    <div className="w-full mb-8">
      <IdentityTabs />
    </div>
  );
}

// Edge runtime을 제거하고 Node.js runtime 사용 (SSG를 위해)
// export const runtime = "edge";
