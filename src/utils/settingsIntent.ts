let shouldReopenSettings = false;

export const requestSettingsReopen = () => {
  shouldReopenSettings = true;
};

export const consumeSettingsReopen = () => {
  const reopen = shouldReopenSettings;
  shouldReopenSettings = false;
  return reopen;
};
