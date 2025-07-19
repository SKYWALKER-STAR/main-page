import React, { useEffect, useState } from 'react';
import { CopyOutlined } from '@ant-design/icons';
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
                  title={<span style={{ fontWeight: 600, fontSize: 18, color: '#2b3a55' }}>{repo.name}</span>}
                  bordered={false}
                  style={{
                    minHeight: 200,
                    borderRadius: 16,
                    background: 'linear-gradient(135deg, #e0e7ff 0%, #f0f4ff 100%)',
                    boxShadow: '0 4px 16px #e0e7ff',
                    cursor: 'pointer',
                    transition: 'box-shadow 0.2s',
                  }}
                  bodyStyle={{ padding: 20 }}
                  hoverable
                  onClick={() => fetchProjectRepos(repo.name)}
                >
                  <div style={{ marginBottom: 8, color: '#555', fontSize: 15 }}>
                    <span style={{ display: 'inline-block', minWidth: 60 }}>公开:</span>
                    <span style={{ color: repo.public ? '#52c41a' : '#faad14', fontWeight: 500 }}>{repo.public ? '是' : '否'}</span>
                  </div>
                  <div style={{ marginBottom: 8, color: '#555', fontSize: 15 }}>
                    <span style={{ display: 'inline-block', minWidth: 60 }}>创建时间:</span>
                    <span>{repo.creation_time ? repo.creation_time.slice(0, 10) : ''}</span>
                  </div>
                  <div style={{ marginBottom: 8, color: '#888', fontSize: 13 }}>
                    <span style={{ display: 'inline-block', minWidth: 60 }}>ID:</span>
                    <span>{repo.project_id}</span>
                  </div>
                  <div style={{ color: '#1890ff', marginTop: 12, fontWeight: 500, fontSize: 15 }}>点击卡片查看镜像</div>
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
                images.map(image => {
                  // 取最新tag信息（假设artifacts[0]为最新）
                  const latestTag = image.artifact_count && image.artifact_count > 0 && image.artifacts && image.artifacts[0] ? image.artifacts[0] : null;
                  const pullCmd = `docker pull mingpower.cn:8866/${image.name}${latestTag && latestTag.tags && latestTag.tags[0] ? ':' + latestTag.tags[0].name : ''}`;
                  return (
                    <Col key={image.id || image.name} xs={24} sm={12} md={8} lg={6}>
                      <Card
                        title={<span style={{ fontWeight: 600, fontSize: 16, color: '#1d3557' }}>{image.name}</span>}
                        bordered={false}
                        style={{
                          minHeight: 120,
                          borderRadius: 14,
                          background: 'linear-gradient(135deg, #f8fafc 0%, #e0f7fa 100%)',
                          boxShadow: '0 2px 8px #e0f7fa',
                          marginBottom: 8,
                          transition: 'box-shadow 0.2s',
                        }}
                        bodyStyle={{ padding: 18 }}
                        hoverable
                      >
                        <div style={{ color: '#888', fontSize: 13, marginBottom: 8 }}>镜像</div>
                        <div style={{
                          background: '#f6ffed',
                          borderRadius: 6,
                          padding: '8px 10px',
                          fontSize: 13,
                          color: '#222',
                          marginBottom: 10,
                          display: 'flex',
                          alignItems: 'center',
                          whiteSpace: 'nowrap',
                          overflow: 'auto',
                        }}>
                          <span style={{ color: '#52c41a', fontWeight: 500 }}>docker pull</span>
                          <span style={{ color: '#1d3557', marginLeft: 6, flex: 1, whiteSpace: 'nowrap', overflow: 'auto' }}>{pullCmd.replace('docker pull ', '')}</span>
                          <span
                            style={{
                              marginLeft: 12,
                              display: 'inline-flex',
                              alignItems: 'center',
                              cursor: 'pointer',
                              transition: 'transform 0.15s',
                            }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.2)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                            onClick={e => {
                              e.stopPropagation();
                              navigator.clipboard.writeText(pullCmd);
                              message.success('已经复制成功');
                            }}
                          >
                            <CopyOutlined style={{ color: '#1890ff', fontSize: 18 }} />
                          </span>
                        </div>
                        <ul style={{ fontSize: 13, color: '#555', margin: 0, paddingLeft: 18, listStyle: 'disc' }}>
                          <li>Tag数: {image.artifact_count !== undefined ? image.artifact_count : '--'}</li>
                          <li>Pull次数: {image.pull_count !== undefined ? image.pull_count : '--'}</li>
                          <li>创建时间: {image.creation_time ? image.creation_time.slice(0, 10) : '--'}</li>
                          <li>项目: {image.project_id !== undefined ? image.project_id : '--'}</li>
                          {image.artifacts && image.artifacts.length > 0 && image.artifacts.map((artifact, idx) => (
                            artifact.tags && artifact.tags.length > 0 && artifact.tags.map((tag, tIdx) => (
                              <li key={tag.name + tIdx} style={{ marginBottom: 2 }}>
                                <span style={{ color: '#1890ff', fontWeight: 500 }}>Tag: {tag.name}</span>
                                <span style={{ marginLeft: 8, color: '#888' }}>
                                  创建: {artifact.push_time ? artifact.push_time.slice(0, 19).replace('T', ' ') : '--'}
                                </span>
                                <span style={{ marginLeft: 8, color: '#888' }}>
                                  大小: {artifact.size ? (artifact.size / 1024 / 1024).toFixed(2) + ' MB' : '--'}
                                </span>
                              </li>
                            ))
                          ))}
                        </ul>
                      </Card>
                    </Col>
                  );
                })
              )}
            </Row>
          </Spin>
        </div>
      )}
    </div>
  );
};

export default HarborRepoList;
