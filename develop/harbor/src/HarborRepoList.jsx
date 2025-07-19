import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Input, Spin, message, Empty } from 'antd';
import axios from 'axios';

const { Search } = Input;
const HARBOR_API = 'https://mingpower.cn:8866/api/v2.0/projects'; // 替换为你的Harbor API地址

const HarborRepoList = () => {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [images, setImages] = useState([]);
  const [loadingImages, setLoadingImages] = useState(false);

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
    setSelectedProject(projectName);
    setLoadingImages(true);
    try {
      const res = await axios.get(`https://mingpower.cn:8866/api/v2.0/projects/${projectName}/repositories`, {
        auth: {
          username: 'admin',
          password: '~E?h^pu%oc1',
        },
      });
      setImages(res.data);
    } catch (err) {
      setImages([]);
      message.error('获取镜像仓库失败');
    }
    setLoadingImages(false);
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
                  style={{ minHeight: 180, borderRadius: 10, background: '#fff', boxShadow: '0 2px 8px #f0f1f2', cursor: 'pointer' }}
                  onClick={() => fetchProjectRepos(repo.name)}
                >
                  <p>公开: {repo.public ? '是' : '否'}</p>
                  <p>创建时间: {repo.creation_time}</p>
                  <p>ID: {repo.project_id}</p>
                  <div style={{ color: '#1890ff', marginTop: 8 }}>点击卡片查看镜像</div>
                </Card>
              </Col>
            ))
          )}
        </Row>
      </Spin>
      {selectedProject && (
        <div style={{ marginTop: 40 }}>
          <h3 style={{ marginBottom: 24 }}>项目 {selectedProject} 下的镜像仓库</h3>
          <Spin spinning={loadingImages}>
            <Row gutter={[24, 24]}>
              {(!images || images.length === 0) && !loadingImages ? (
                <Col span={24} style={{ textAlign: 'center' }}>
                  <Empty description="暂无镜像仓库" />
                </Col>
              ) : (
                images.map(image => (
                  <Col key={image.id || image.name} xs={24} sm={12} md={8} lg={6}>
                    <Card
                      title={image.name}
                      bordered
                      style={{ minHeight: 120, borderRadius: 10, background: '#fafafa', boxShadow: '0 1px 4px #f0f1f2' }}
                    >
                      <p>Pull命令: <br /><span style={{ fontSize: 13, color: '#555' }}>docker pull {image.name}</span></p>
                    </Card>
                  </Col>
                ))
              )}
            </Row>
          </Spin>
        </div>
      )}
    </div>
  );
};

export default HarborRepoList;
