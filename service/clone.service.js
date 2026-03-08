import simpleGit from "simple-git";
const git = simpleGit();
export const cloneRepo = async (repoUrl, localPath) => {
  const test = git.clone(repoUrl, localPath);
  console.log(test);
  return test;
};
