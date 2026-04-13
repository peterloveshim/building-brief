import { View, Text, Image, StyleSheet } from "@react-pdf/renderer";

type BrandingHeaderProps = {
  userProfile?: { name: string; contact: string; logoUrl?: string };
  generatedAt: string;
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottom: "1px solid #E5E5E5",
    paddingBottom: 10,
    marginBottom: 16,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logo: {
    width: 36,
    height: 36,
  },
  userInfo: {
    flexDirection: "column",
    gap: 2,
  },
  userName: {
    fontSize: 10,
    fontWeight: 700,
    color: "#0A0A0A",
    fontFamily: "NotoSansKR",
  },
  userContact: {
    fontSize: 8,
    color: "#6B6B6B",
    fontFamily: "NotoSansKR",
  },
  rightSection: {
    flexDirection: "column",
    alignItems: "flex-end",
    gap: 2,
  },
  brandName: {
    fontSize: 10,
    fontWeight: 700,
    color: "#1A56DB",
    fontFamily: "NotoSansKR",
  },
  generatedAt: {
    fontSize: 7,
    color: "#9CA3AF",
    fontFamily: "NotoSansKR",
  },
});

export function BrandingHeader({
  userProfile,
  generatedAt,
}: BrandingHeaderProps) {
  return (
    <View style={styles.header}>
      {/* 사용자 정보 */}
      <View style={styles.leftSection}>
        {userProfile?.logoUrl && (
          // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image는 alt 미지원
          <Image src={userProfile.logoUrl} style={styles.logo} />
        )}
        {userProfile && (
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{userProfile.name}</Text>
            <Text style={styles.userContact}>{userProfile.contact}</Text>
          </View>
        )}
      </View>

      {/* BuildingBrief 워터마크 */}
      <View style={styles.rightSection}>
        <Text style={styles.brandName}>BuildingBrief</Text>
        <Text style={styles.generatedAt}>생성일: {generatedAt}</Text>
      </View>
    </View>
  );
}
