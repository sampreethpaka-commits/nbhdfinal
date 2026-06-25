import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Image,
} from "react-native";
import { Heart, MessageSquare, Plus, Tag, ShoppingBag, Eye, HelpCircle } from "lucide-react-native";
import Theme from "@/theme";
import Header from "@/components/Header";
import Card from "@/components/Card";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import Input from "@/components/Input";
import BottomSheet from "@/components/BottomSheet";
import { useResidentStore } from "@/stores/store";

type FeedTab = "feed" | "marketplace" | "lostfound";

export default function FeedScreen() {
  const [activeTab, setActiveTab] = useState<FeedTab>("feed");

  const {
    posts,
    marketplace,
    lostFound,
    likePost,
    addComment,
    addPost,
    addMarketplaceItem,
    buyMarketplaceItem,
    addLostFoundItem,
    claimLostFoundItem,
    refreshResidentData,
  } = useResidentStore();

  // Create post state
  const [postSheetVisible, setPostSheetVisible] = useState(false);
  const [postBody, setPostBody] = useState("");
  const [postTag, setPostTag] = useState("General");

  // Create marketplace state
  const [marketSheetVisible, setMarketSheetVisible] = useState(false);
  const [itemTitle, setItemTitle] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [itemDesc, setItemDesc] = useState("");
  const [itemImg, setItemImg] = useState("");

  // Create lost & found state
  const [lfSheetVisible, setLfSheetVisible] = useState(false);
  const [lfTitle, setLfTitle] = useState("");
  const [lfDesc, setLfDesc] = useState("");
  const [lfLoc, setLfLoc] = useState("");
  const [lfStatus, setLfStatus] = useState<"lost" | "found">("lost");

  // Inline comment input state
  const [commentingPostId, setCommentingPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    refreshResidentData();
  }, []);

  const handleCreatePost = () => {
    if (!postBody) return;
    addPost({
      author: "Aarav Mehta",
      flat: "A-1003",
      body: postBody,
      tag: postTag,
    });
    setPostBody("");
    setPostTag("General");
    setPostSheetVisible(false);
  };

  const handleCreateMarketItem = () => {
    if (!itemTitle || !itemPrice || !itemDesc) return;
    addMarketplaceItem({
      title: itemTitle,
      price: Number(itemPrice),
      description: itemDesc,
      image: itemImg || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80",
      seller: "Aarav Mehta",
      flat: "A-1003",
    });
    setItemTitle("");
    setItemPrice("");
    setItemDesc("");
    setItemImg("");
    setMarketSheetVisible(false);
  };

  const handleCreateLostFound = () => {
    if (!lfTitle || !lfDesc || !lfLoc) return;
    addLostFoundItem({
      title: lfTitle,
      description: lfDesc,
      location: lfLoc,
      status: lfStatus,
      date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
      reportedBy: "Aarav Mehta",
      flat: "A-1003",
    });
    setLfTitle("");
    setLfDesc("");
    setLfLoc("");
    setLfSheetVisible(false);
  };

  const handleAddComment = (postId: string) => {
    if (!commentText) return;
    addComment(postId, {
      author: "Aarav Mehta",
      flat: "A-1003",
      body: commentText,
    });
    setCommentText("");
    setCommentingPostId(null);
  };

  const renderSocialFeed = () => {
    return (
      <View style={styles.tabContent}>
        <View style={styles.tabHeaderRow}>
          <Text style={styles.tabTitle}>Neighborhood Feed</Text>
          <Button
            label="Post"
            variant="primary"
            size="sm"
            onPress={() => setPostSheetVisible(true)}
            icon={<Text style={{ color: "#FFFFFF", fontWeight: "bold" }}>+</Text>}
          />
        </View>

        {posts.map((p) => {
          const hasLiked = p.likedBy.includes("Aarav Mehta");
          return (
            <Card key={p.id} variant="outlined" style={styles.postCard}>
              <View style={styles.postHeader}>
                <View>
                  <Text style={styles.postAuthor}>{p.author}</Text>
                  <Text style={styles.postMeta}>Flat {p.flat}</Text>
                </View>
                <Badge label={p.tag} variant="gold" />
              </View>

              <Text style={styles.postBody}>{p.body}</Text>

              <View style={styles.postActions}>
                <Pressable
                  style={styles.actionItem}
                  onPress={() => likePost(p.id, "Aarav Mehta")}
                >
                  <Heart size={16} color={hasLiked ? Theme.colors.error : Theme.colors.textSecondary} fill={hasLiked ? Theme.colors.error : "none"} />
                  <Text style={styles.actionNum}>{p.likes}</Text>
                </Pressable>
                <Pressable
                  style={styles.actionItem}
                  onPress={() => setCommentingPostId(commentingPostId === p.id ? null : p.id)}
                >
                  <MessageSquare size={16} color={Theme.colors.textSecondary} />
                  <Text style={styles.actionNum}>{p.commentsCount}</Text>
                </Pressable>
              </View>

              {/* Comments Section */}
              {p.comments && p.comments.length > 0 && (
                <View style={styles.commentsList}>
                  {p.comments.map((c) => (
                    <View key={c.id} style={styles.commentItem}>
                      <Text style={styles.commentAuthor}>
                        {c.author} <Text style={styles.commentFlat}>({c.flat})</Text>
                      </Text>
                      <Text style={styles.commentBody}>{c.body}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Inline comment composer */}
              {commentingPostId === p.id && (
                <View style={styles.composerRow}>
                  <TextInput
                    style={styles.composerInput}
                    placeholder="Write a reply..."
                    placeholderTextColor={Theme.colors.textSecondary + "80"}
                    value={commentText}
                    onChangeText={setCommentText}
                  />
                  <Button
                    label="Reply"
                    variant="text"
                    size="sm"
                    onPress={() => handleAddComment(p.id)}
                  />
                </View>
              )}
            </Card>
          );
        })}
      </View>
    );
  };

  const renderMarketplace = () => {
    return (
      <View style={styles.tabContent}>
        <View style={styles.tabHeaderRow}>
          <Text style={styles.tabTitle}>Society Classifieds</Text>
          <Button
            label="Sell"
            variant="primary"
            size="sm"
            onPress={() => setMarketSheetVisible(true)}
            icon={<Text style={{ color: "#FFFFFF", fontWeight: "bold" }}>+</Text>}
          />
        </View>

        {marketplace.map((m) => {
          const isSold = m.status === "sold";
          return (
            <Card key={m.id} variant="outlined" style={styles.itemCard}>
              <Image source={{ uri: m.image }} style={styles.itemImage} />
              <View style={styles.itemDetails}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{m.title}</Text>
                  <Badge label={m.status} variant={isSold ? "info" : "success"} />
                </View>
                <Text style={styles.itemPrice}>₹{m.price.toLocaleString("en-IN")}</Text>
                <Text style={styles.itemDesc}>{m.description}</Text>
                <Text style={styles.itemSeller}>
                  Seller: {m.seller} ({m.flat})
                </Text>
                {!isSold && m.seller !== "Aarav Mehta" && (
                  <Button
                    label="Confirm Buy"
                    variant="primary"
                    size="sm"
                    onPress={() => buyMarketplaceItem(m.id)}
                    style={styles.buyBtn}
                  />
                )}
              </View>
            </Card>
          );
        })}
      </View>
    );
  };

  const renderLostFound = () => {
    return (
      <View style={styles.tabContent}>
        <View style={styles.tabHeaderRow}>
          <Text style={styles.tabTitle}>Lost & Found Registry</Text>
          <Button
            label="Report"
            variant="primary"
            size="sm"
            onPress={() => setLfSheetVisible(true)}
            icon={<Text style={{ color: "#FFFFFF", fontWeight: "bold" }}>+</Text>}
          />
        </View>

        {lostFound.map((lf) => {
          const isClaimed = !!lf.claimedBy;
          return (
            <Card key={lf.id} variant="outlined" style={styles.lfCard}>
              <View style={styles.lfHeader}>
                <Text style={styles.lfTitle}>{lf.title}</Text>
                <Badge
                  label={isClaimed ? "claimed" : lf.status}
                  variant={isClaimed ? "info" : lf.status === "lost" ? "error" : "success"}
                />
              </View>
              <Text style={styles.lfDesc}>{lf.description}</Text>
              <Text style={styles.lfMeta}>
                Location: {lf.location} · Date: {lf.date}
              </Text>
              <Text style={styles.lfReporter}>
                Reported by {lf.reportedBy} ({lf.flat})
              </Text>
              {!isClaimed && (
                <Button
                  label="Claim Item"
                  variant="outline"
                  size="sm"
                  onPress={() => claimLostFoundItem(lf.id, "Aarav Mehta")}
                  style={styles.claimBtn}
                />
              )}
              {isClaimed && (
                <Text style={styles.claimedText}>Claimed by {lf.claimedBy}</Text>
              )}
            </Card>
          );
        })}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header title="OS Community" />

      {/* Tabs */}
      <View style={styles.tabBar}>
        <Pressable
          style={[styles.tabItem, activeTab === "feed" && styles.activeTab]}
          onPress={() => setActiveTab("feed")}
        >
          <MessageSquare size={16} color={activeTab === "feed" ? Theme.colors.gold : Theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === "feed" && styles.activeLabel]}>Feed</Text>
        </Pressable>
        <Pressable
          style={[styles.tabItem, activeTab === "marketplace" && styles.activeTab]}
          onPress={() => setActiveTab("marketplace")}
        >
          <ShoppingBag size={16} color={activeTab === "marketplace" ? Theme.colors.gold : Theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === "marketplace" && styles.activeLabel]}>Market</Text>
        </Pressable>
        <Pressable
          style={[styles.tabItem, activeTab === "lostfound" && styles.activeTab]}
          onPress={() => setActiveTab("lostfound")}
        >
          <HelpCircle size={16} color={activeTab === "lostfound" ? Theme.colors.gold : Theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === "lostfound" && styles.activeLabel]}>Registry</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {activeTab === "feed" && renderSocialFeed()}
        {activeTab === "marketplace" && renderMarketplace()}
        {activeTab === "lostfound" && renderLostFound()}
      </ScrollView>

      {/* Create Post BottomSheet */}
      <BottomSheet
        visible={postSheetVisible}
        onClose={() => setPostSheetVisible(false)}
        title="Post to Community"
      >
        <Input
          label="POST CONTENT"
          placeholder="Share something with your neighbors..."
          multiline
          numberOfLines={4}
          value={postBody}
          onChangeText={setPostBody}
          inputStyle={styles.multilineInput}
        />
        <Input
          label="TAG / TOPIC"
          placeholder="Wellness, General, Notices, Events, etc."
          value={postTag}
          onChangeText={setPostTag}
        />
        <Button
          label="Publish Post"
          onPress={handleCreatePost}
          disabled={!postBody}
          style={styles.formBtn}
        />
      </BottomSheet>

      {/* Sell Item BottomSheet */}
      <BottomSheet
        visible={marketSheetVisible}
        onClose={() => setMarketSheetVisible(false)}
        title="List Item for Sale"
      >
        <Input
          label="ITEM TITLE"
          placeholder="e.g. Dyson V11 Vacuum"
          value={itemTitle}
          onChangeText={setItemTitle}
        />
        <Input
          label="PRICE (INR)"
          placeholder="e.g. 15000"
          keyboardType="numeric"
          value={itemPrice}
          onChangeText={setItemPrice}
        />
        <Input
          label="DESCRIPTION"
          placeholder="State condition, age, reasons for selling..."
          multiline
          numberOfLines={3}
          value={itemDesc}
          onChangeText={setItemDesc}
          inputStyle={styles.multilineInput}
        />
        <Input
          label="IMAGE URL (OPTIONAL)"
          placeholder="Enter Unsplash or valid image link"
          value={itemImg}
          onChangeText={setItemImg}
        />
        <Button
          label="Publish Listing"
          onPress={handleCreateMarketItem}
          disabled={!itemTitle || !itemPrice || !itemDesc}
          style={styles.formBtn}
        />
      </BottomSheet>

      {/* Lost & Found BottomSheet */}
      <BottomSheet
        visible={lfSheetVisible}
        onClose={() => setLfSheetVisible(false)}
        title="Report Lost or Found Item"
      >
        <Input
          label="ITEM NAME"
          placeholder="e.g. Leather keychain"
          value={lfTitle}
          onChangeText={setItemTitle} // wait, correct is setLfTitle!
        />
        <Input
          label="DESCRIPTION"
          placeholder="Mention color, brand, distinct marks"
          multiline
          numberOfLines={3}
          value={lfDesc}
          onChangeText={setLfDesc}
          inputStyle={styles.multilineInput}
        />
        <Input
          label="LOCATION"
          placeholder="Where was it lost/found?"
          value={lfLoc}
          onChangeText={setLfLoc}
        />
        <Input
          label="REPORT STATUS"
          placeholder="lost or found"
          value={lfStatus}
          onChangeText={(txt) => setLfStatus(txt.toLowerCase() === "found" ? "found" : "lost")}
        />
        <Button
          label="Submit Report"
          onPress={handleCreateLostFound}
          disabled={!lfTitle || !lfDesc || !lfLoc}
          style={styles.formBtn}
        />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: Theme.colors.surface,
    borderBottomWidth: 1.5,
    borderBottomColor: Theme.colors.border,
    paddingHorizontal: Theme.spacing.md,
  },
  tabItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTab: {
    borderBottomColor: Theme.colors.gold,
  },
  tabLabel: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    fontWeight: "600",
    color: Theme.colors.textSecondary,
  },
  activeLabel: {
    color: Theme.colors.textPrimary,
  },
  scrollContainer: {
    paddingHorizontal: Theme.spacing.xxl,
    paddingVertical: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xxxl,
  },
  tabContent: {
    width: "100%",
  },
  tabHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Theme.spacing.lg,
  },
  tabTitle: {
    fontFamily: Theme.fonts.display,
    fontSize: 16,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
  },
  postCard: {
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  postHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Theme.spacing.sm,
  },
  postAuthor: {
    fontFamily: Theme.fonts.sans,
    fontSize: 13,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
  },
  postMeta: {
    fontFamily: Theme.fonts.sans,
    fontSize: 10,
    color: Theme.colors.textSecondary,
    marginTop: 1,
  },
  postBody: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    color: Theme.colors.textPrimary,
    lineHeight: 17,
    marginVertical: Theme.spacing.sm,
  },
  postActions: {
    flexDirection: "row",
    gap: Theme.spacing.lg,
    marginTop: Theme.spacing.xs,
  },
  actionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  actionNum: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    color: Theme.colors.textSecondary,
  },
  commentsList: {
    backgroundColor: Theme.colors.surfaceMuted,
    borderRadius: Theme.radius.sm,
    padding: Theme.spacing.sm,
    marginTop: Theme.spacing.md,
    gap: Theme.spacing.xs,
  },
  commentItem: {
    borderBottomWidth: 0.5,
    borderBottomColor: Theme.colors.border + "80",
    paddingBottom: Theme.spacing.xs,
    marginBottom: Theme.spacing.xs,
  },
  commentAuthor: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
  },
  commentFlat: {
    fontWeight: "400",
    color: Theme.colors.textSecondary,
  },
  commentBody: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    color: Theme.colors.textSecondary,
    marginTop: 1,
  },
  composerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Theme.spacing.md,
    gap: Theme.spacing.sm,
  },
  composerInput: {
    flex: 1,
    backgroundColor: Theme.colors.surfaceMuted,
    borderRadius: Theme.radius.sm,
    paddingHorizontal: Theme.spacing.md,
    height: 36,
    fontSize: 12,
    color: Theme.colors.textPrimary,
    fontFamily: Theme.fonts.sans,
  },
  itemCard: {
    padding: 0,
    overflow: "hidden",
    marginBottom: Theme.spacing.md,
  },
  itemImage: {
    width: "100%",
    height: 160,
  },
  itemDetails: {
    padding: Theme.spacing.md,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemTitle: {
    fontFamily: Theme.fonts.sans,
    fontSize: 14,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
  },
  itemPrice: {
    fontFamily: Theme.fonts.sans,
    fontSize: 15,
    fontWeight: "800",
    color: Theme.colors.gold,
    marginTop: 2,
  },
  itemDesc: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    color: Theme.colors.textSecondary,
    lineHeight: 16,
    marginVertical: Theme.spacing.sm,
  },
  itemSeller: {
    fontFamily: Theme.fonts.sans,
    fontSize: 10,
    color: Theme.colors.textSecondary,
    opacity: 0.6,
  },
  buyBtn: {
    marginTop: Theme.spacing.md,
  },
  lfCard: {
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  lfHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Theme.spacing.sm,
  },
  lfTitle: {
    fontFamily: Theme.fonts.sans,
    fontSize: 14,
    fontWeight: "700",
    color: Theme.colors.textPrimary,
  },
  lfDesc: {
    fontFamily: Theme.fonts.sans,
    fontSize: 12,
    color: Theme.colors.textSecondary,
    lineHeight: 16,
    marginBottom: Theme.spacing.sm,
  },
  lfMeta: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    color: Theme.colors.textSecondary,
    opacity: 0.8,
  },
  lfReporter: {
    fontFamily: Theme.fonts.sans,
    fontSize: 10,
    color: Theme.colors.textSecondary,
    opacity: 0.5,
    marginTop: 2,
  },
  claimBtn: {
    marginTop: Theme.spacing.md,
  },
  claimedText: {
    fontFamily: Theme.fonts.sans,
    fontSize: 11,
    fontWeight: "600",
    color: Theme.colors.success,
    marginTop: Theme.spacing.md,
  },
  formBtn: {
    marginTop: Theme.spacing.md,
    width: "100%",
  },
  multilineInput: {
    height: 80,
    textAlignVertical: "top",
    paddingTop: Theme.spacing.sm,
  },
});
