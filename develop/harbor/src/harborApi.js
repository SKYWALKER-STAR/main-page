import axios from 'axios';
import { message } from 'antd';

// 获取指定repository下所有artifact
// projectName: 项目名，repoName: 仓库名
export const fetchRepoArtifacts = async (projectName, repoName) => {
  try {
    const res = await axios.get(`https://mingpower.cn:8866/api/v2.0/projects/${projectName}/repositories/${encodeURIComponent(repoName)}/artifacts`, {
      auth: {
        username: 'admin',
        password: '~E?h^pu%oc1',
      },
    });
    return res.data; // 返回artifact数组
  } catch (err) {
    message.error('获取artifact列表失败');
    return [];
  }
};
