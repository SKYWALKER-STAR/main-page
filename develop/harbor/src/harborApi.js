import axios from 'axios';
import { message } from 'antd';

// 查询单个artifact详细内容
// projectName: 项目名，repoName: 仓库名，digest: artifact唯一digest
export const fetchArtifactDetail = async (projectName, repoName, digest) => {
  try {
    const res = await axios.get(`https://mingpower.cn:8866/api/v2.0/projects/${projectName}/repositories/${encodeURIComponent(repoName)}/artifacts/${digest}`, {
      auth: {
        username: 'admin',
        password: '~E?h^pu%oc1',
      },
    });
    return res.data;
  } catch (err) {
    message.error('获取artifact详情失败');
    return null;
  }
};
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
