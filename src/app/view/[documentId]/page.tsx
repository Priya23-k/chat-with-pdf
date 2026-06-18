const handleShare = () => {
  const link = `${window.location.origin}/view/${documentId}?ref=shared`;
  setShareLink(link);
  setShowShare(true);
};