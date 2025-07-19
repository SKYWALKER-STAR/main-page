import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Input, Spin, message, Empty } from 'antd';
import axios from 'axios';

const { Search } = Input;
const HARBOR_API = 'https://mingpower.cn:8866/api/v2.0/projects'; // 替换为你的Harbor API地址

const HarborRepoList = () => {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [repoImages, setRepoImages] = useState({}); // { projectName: [repo1, repo2, ...] }
  const [loadingImages, setLoadingImages] = useState({}); // { projectName: true/false }

  const fetchRepos = async (searchVal = '') => {
    setLoading(true);
    try {
      const res = await axios.get(HARBOR_API, {
        params: searchVal ? { name: searchVal } : {},
        auth: {
          username: 'admin', // Harbor用户名
          password: '~E?h^pu%oc1', // Harbor密码
        },
      });
      setRepos(res.data);
    } catch (err) {
      message.error('获取仓库列表失败');
    }
    setLoading(false);
  };

  // 获取某个项目下的镜像仓库
  const fetchProjectRepos = async (projectName) => {
    setLoadingImages(prev => ({ ...prev, [projectName]: true }));
    try {
      const res = await axios.get(`https://mingpower.cn:8866/api/v2.0/projects/${projectName}/repositories`, {
        auth: {
          username: 'admin',
          password: '~E?h^pu%oc1',
        },
      });
      setRepoImages(prev => ({ ...prev, [projectName]: res.data }));
    } catch (err) {
      message.error('获取镜像仓库失败');
    }
    setLoadingImages(prev => ({ ...prev, [projectName]: false }));
  };

  useEffect(() => {
    fetchRepos();
  }, []);

  return (
    <div style={{ padding: 32, maxWidth: 1200, margin: '0 auto' }}>
      <h2 style={{ marginBottom: 24 }}>Harbor 仓库卡片展示</h2>
      <Search
        placeholder="输入项目名称搜索"
        enterButton="搜索"
        onSearch={val => fetchRepos(val)}
        style={{ width: 320, marginBottom: 32 }}
      />
      <Spin spinning={loading}>
        <Row gutter={[24, 24]}>
          {(!repos || repos.length === 0) && !loading ? (
            <Col span={24} style={{ textAlign: 'center' }}>
              <Empty description="暂无数据" />
            </Col>
          ) : (
            repos.map(repo => (
              <Col key={repo.project_id} xs={24} sm={12} md={8} lg={6}>
                <Card
                  title={repo.name}
                  bordered
                  style={{ minHeight: 220, borderRadius: 10, background: '#fff', boxShadow: '0 2px 8px #f0f1f2' }}
                  extra={
                    <a
                      href="#"
                      onClick={e => {
                        e.preventDefault();
                        fetchProjectRepos(repo.name);
                      }}
                    >
                      查看镜像
                    </a>
                  }
                >
                  <p>公开: {repo.public ? '是' : '否'}</p>
                  <p>创建时间: {repo.creation_time}</p>
                  <p>ID: {repo.project_id}</p>
                  <div style={{ marginTop: 12 }}>
                    {loadingImages[repo.name] ? (
                      <Spin size="small" />
                    ) : repoImages[repo.name] ? (
                      repoImages[repo.name].length === 0 ? (
                        <span style={{ color: '#888' }}>无镜像仓库</span>
                      ) : (
                        <ul style={{ paddingLeft: 16 }}>
                          {repoImages[repo.name].map(image => (
                            <li key={image.id || image.name} style={{ fontSize: 13 }}>
                              {image.name}
                            </li>
                          ))}
                        </ul>
                      )
                    ) : null}
                  </div>
                </Card>
              </Col>
            ))
          )}
        </Row>
      </Spin>
    </div>
  );
};

export default HarborRepoList;
