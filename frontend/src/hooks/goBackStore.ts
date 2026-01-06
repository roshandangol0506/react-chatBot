// Store for managing goBack history
export const goBackHistory: any[] = [];

export const addToGoBackHistory = (data: any) => {
  if (
    goBackHistory.length === 0 ||
    goBackHistory[goBackHistory.length - 1] !== data
  ) {
    if (data) {
      goBackHistory.push(data);
      console.log(goBackHistory, "goBack history updated");
    }
  }
};

export const popFromGoBackHistory = () => {
  if (goBackHistory.length >= 1) {
    goBackHistory.pop();
    return goBackHistory[goBackHistory.length - 1];
  }
  return null;
};

export const clearGoBackHistory = () => {
  goBackHistory.length = 0;
};

export const getGoBackHistoryLength = () => {
  return goBackHistory.length;
};
