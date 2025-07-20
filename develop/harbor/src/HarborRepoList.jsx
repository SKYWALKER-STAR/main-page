import { fetchRepoArtifacts } from './harborApi';
import React, { useEffect, useState } from 'react';
import { CopyOutlined, GithubOutlined, EyeOutlined } from '@ant-design/icons';
import { Tooltip, notification } from 'antd';
import { Card, Row, Col, Input, Spin, message, Empty, Modal } from 'antd';
import axios from 'axios';

const { Search } = Input;
const HARBOR_API = 'https://mingpower.cn:8866/api/v2.0/projects'; // 替换为你的Harbor API地址

const HarborRepoList = () => {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [images, setImages] = useState([]);
  const [loadingImages, setLoadingImages] = useState(false);
  // 新增：用于下拉展示project下repo及artifact
  const [expandedProject, setExpandedProject] = useState(null);
  const [projectRepos, setProjectRepos] = useState([]);
  const [projectReposLoading, setProjectReposLoading] = useState(false);
  const [repoArtifactsMap, setRepoArtifactsMap] = useState({}); // { repoName: [artifact, ...] }
  const [modalVisible, setModalVisible] = useState(false);
  const [modalCmd, setModalCmd] = useState('');
  const [inputVal, setInputVal] = useState('');
  // artifact详情弹窗
  const [artifactDetailVisible, setArtifactDetailVisible] = useState(false);
  const [artifactDetailData, setArtifactDetailData] = useState(null);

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
    // 设置tab标题和favicon
    document.title = 'minicloud';
    let favicon = document.querySelector("link[rel='icon']");
    if (!favicon) {
      favicon = document.createElement('link');
      favicon.rel = 'icon';
      document.head.appendChild(favicon);
    }
    favicon.type = 'image/png';
    favicon.href = require('./images/cloud-up-f.png');
  }, []);

  return (
    <React.Fragment>
      {/* 顶部导航栏 */}
      <div style={{
        width: '100%',
        height: 60,
        background: '#184c3c',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 40px',
        boxSizing: 'border-box',
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img src={require('./images/cloud-up-f.png')} alt="minicloud" style={{ width: 32, height: 32, marginRight: 12, verticalAlign: 'middle' }} />
          <span style={{ color: '#fff', fontWeight: 700, fontSize: 22, letterSpacing: 1 }}>minicloud</span>
        </div>
        <a
          href="https://github.com/goharbor/harbor"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: '#fff',
            background: 'rgba(255,255,255,0.08)',
            border: 'none',
            borderRadius: 20,
            padding: '8px 22px',
            fontSize: 17,
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            cursor: 'pointer',
            transition: 'background 0.2s',
            textDecoration: 'none',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.18)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
        >
          <GithubOutlined style={{ fontSize: 20, marginRight: 6 }} /> Harbor Github
        </a>
      </div>
      <div style={{ padding: 32, maxWidth: 1200, margin: '0 auto', overflowX: 'hidden' }}>
        {/* Bing风格搜索栏 */}
        {/* ...existing code... */}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 36 }}>
        <form
          onSubmit={e => {
            e.preventDefault();
            fetchRepos(inputVal);
          }}
          style={{ display: 'flex', alignItems: 'center', width: 600, maxWidth: '90%' }}
        >
          <input
            type="text"
            placeholder="输入项目名称搜索"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            style={{
              flex: 1,
              height: 48,
              borderRadius: '24px 0 0 24px',
              fontSize: 20,
              background: '#fff',
              border: '1px solid #e5e7eb',
              boxShadow: '0 2px 16px 0 rgba(0,0,0,0.08)',
              paddingLeft: 28,
              outline: 'none',
              transition: 'box-shadow 0.2s',
              borderRight: 'none',
            }}
          />
          <button
            type="submit"
            style={{
              height: 48,
              minWidth: 100,
              borderRadius: '0 24px 24px 0',
              background: '#2563eb',
              color: '#fff',
              fontSize: 20,
              border: '1px solid #2563eb',
              borderLeft: 'none',
              cursor: 'pointer',
              fontWeight: 500,
              letterSpacing: 2,
              transition: 'background 0.2s',
            }}
          >
            搜索
          </button>
        </form>
      </div>
      <Spin spinning={loading}>
        <Row gutter={[0, 18]} style={{ flexDirection: 'column', margin: 0, width: '100%' }}>
          {(!repos || repos.length === 0) && !loading ? (
            <Col span={24} style={{ textAlign: 'center' }}>
              <Empty description="暂无数据" />
            </Col>
          ) : (
            repos.map(repo => (
              <React.Fragment key={repo.project_id}>
                <Col span={24} style={{ width: '70%', margin: '0 auto', minWidth: 360, maxWidth: 900 }}>
                  <Card
                    title={<span style={{ fontWeight: 600, fontSize: 18, color: '#2b3a55' }}>{repo.name}</span>}
                    bordered={false}
                    style={{
                      minHeight: 80,
                      borderRadius: 14,
                      background: 'linear-gradient(90deg, #e0e7ff 0%, #f0f4ff 100%)',
                      boxShadow: '0 2px 8px #e0e7ff',
                      cursor: 'pointer',
                      transition: 'box-shadow 0.2s',
                      marginBottom: 0,
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                    bodyStyle={{ padding: 18 }}
                    hoverable
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 32,
                        flexWrap: 'wrap',
                        background: 'linear-gradient(90deg, #e3f2fd 0%, #f0f4ff 100%)',
                        borderRadius: 10,
                        padding: '10px 18px',
                        marginBottom: 2,
                        boxShadow: '0 1px 4px #e0e7ff',
                      }}
                    >
                      <span style={{ color: '#555', fontSize: 15, fontWeight: 500 }}>公开: <span style={{ color: repo.public ? '#52c41a' : '#faad14', fontWeight: 700 }}>{repo.public ? '是' : '否'}</span></span>
                      <span style={{ color: '#555', fontSize: 15, fontWeight: 500 }}>创建时间: <span style={{ fontWeight: 700 }}>{repo.creation_time ? repo.creation_time.slice(0, 10) : ''}</span></span>
                      <span style={{ color: '#888', fontSize: 13, fontWeight: 500 }}>ID: <span style={{ fontWeight: 700 }}>{repo.project_id}</span></span>
                      <span style={{ color: '#1976d2', fontSize: 15, fontWeight: 500 }}>Owner: <span style={{ fontWeight: 700 }}>{repo.owner_name || '--'}</span></span>
                      <span style={{ color: '#ef6c00', fontSize: 15, fontWeight: 500 }}>Repo数: <span style={{ fontWeight: 700 }}>{repo.repo_count !== undefined ? repo.repo_count : '--'}</span></span>
                      <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                        <Tooltip title="点击查看所有artifact">
                          <EyeOutlined
                            style={{
                              color: expandedProject === repo.name ? '#1746a2' : '#2563eb',
                              fontSize: 26,
                              cursor: 'pointer',
                              transition: 'color 0.2s, transform 0.2s',
                              marginRight: 2,
                              transform: expandedProject === repo.name ? 'scale(1.18)' : 'scale(1)',
                            }}
                            onClick={async (e) => {
                              e.stopPropagation();
                              if (expandedProject === repo.name) {
                                setExpandedProject(null);
                                setProjectRepos([]);
                                setRepoArtifactsMap({});
                                return;
                              }
                              setExpandedProject(repo.name);
                              setProjectReposLoading(true);
                              try {
                                const res = await axios.get(`https://mingpower.cn:8866/api/v2.0/projects/${repo.name}/repositories`, {
                                  auth: {
                                    username: 'admin',
                                    password: '~E?h^pu%oc1',
                                  },
                                });
                                setProjectRepos(res.data);
                                const artifactsMap = {};
                                for (const r of res.data) {
                                  artifactsMap[r.name] = await fetchRepoArtifacts(repo.name, r.name.replace(`${repo.name}/`, ''));
                                }
                                setRepoArtifactsMap(artifactsMap);
                              } catch (err) {
                                setProjectRepos([]);
                                setRepoArtifactsMap({});
                              }
                              setProjectReposLoading(false);
                            }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.18)'}
                            onMouseLeave={e => e.currentTarget.style.transform = expandedProject === repo.name ? 'scale(1.18)' : 'scale(1)'}
                          />
                        </Tooltip>
                      </span>
                    </div>
                  </Card>
                </Col>
                {/* 下拉区域 */}
                {expandedProject === repo.name && (
                  <Col span={24} style={{ width: '70%', margin: '0 auto', minWidth: 360, maxWidth: 900, background: 'rgba(240,245,255,0.7)', borderRadius: 12, marginBottom: 18, boxShadow: '0 2px 8px #e0e7ff', padding: 18 }}>
                    {projectReposLoading ? (
                      <Spin />
                    ) : (
                      projectRepos.length === 0 ? (
                        <div style={{ color: '#aaa', fontSize: 15, padding: 12 }}>暂无仓库</div>
                      ) : (
                        projectRepos.map(r => (
                          <div key={r.name} style={{ marginBottom: 18 }}>
                            <div style={{ fontWeight: 600, fontSize: 16, color: '#1d3557', marginBottom: 6 }}>{r.name.replace(`${repo.name}/`, '')}</div>
                            {(repoArtifactsMap[r.name] && repoArtifactsMap[r.name].length > 0) ? (
                              <table style={{ width: '100%', borderCollapse: 'collapse', background: 'transparent', marginBottom: 8, tableLayout: 'fixed' }}>
                                <colgroup>
                                  <col style={{ width: '120px' }} />
                                  <col style={{ width: '90px' }} />
                                  <col style={{ width: '180px' }} />
                                  <col style={{ width: '100px' }} />
                                  <col style={{ width: '260px' }} />
                                </colgroup>
                                <thead>
                                  <tr style={{ background: '#f0f5ff' }}>
                                    <th style={{ padding: '8px 6px', fontWeight: 700, color: '#1d3557', fontSize: 14, borderRadius: 4, textAlign: 'left', verticalAlign: 'middle', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Tag</th>
                                    <th style={{ padding: '8px 6px', fontWeight: 700, color: '#1d3557', fontSize: 14, borderRadius: 4, textAlign: 'left', verticalAlign: 'middle', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>大小</th>
                                    <th style={{ padding: '8px 6px', fontWeight: 700, color: '#1d3557', fontSize: 14, borderRadius: 4, textAlign: 'left', verticalAlign: 'middle', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Digest</th>
                                    <th style={{ padding: '8px 6px', fontWeight: 700, color: '#1d3557', fontSize: 14, borderRadius: 4, textAlign: 'left', verticalAlign: 'middle', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>架构</th>
                                    <th style={{ padding: '8px 6px', fontWeight: 700, color: '#1d3557', fontSize: 14, borderRadius: 4, textAlign: 'left', verticalAlign: 'middle', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>拉取命令</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {repoArtifactsMap[r.name].map((artifact, idx) => (
                                    (artifact.tags && artifact.tags.length > 0) ? artifact.tags.map((tag, tIdx) => {
                                      const pullCmd = `docker pull mingpower.cn:8866/${r.name}:${tag.name}`;
                                      return (
                                        <tr key={tag.name + tIdx} style={{ borderBottom: '1px solid #e0e7ef' }}>
                                          <td style={{ padding: '8px 6px', fontWeight: 600, color: '#1890ff', fontSize: 14, textAlign: 'left', verticalAlign: 'middle', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', cursor: 'pointer', textDecoration: 'underline', transition: 'color 0.18s' }}
                                            onClick={() => {
                                              setArtifactDetailData(artifact);
                                              setArtifactDetailVisible(true);
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.color = '#1746a2'}
                                            onMouseLeave={e => e.currentTarget.style.color = '#1890ff'}
                                          >
                                            <Tooltip title={tag.name} placement="topLeft">
                                              <span style={{ display: 'inline-block', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', verticalAlign: 'middle' }}>{tag.name}</span>
                                            </Tooltip>
                                          </td>
                                          <td style={{ padding: '8px 6px', color: '#555', fontSize: 13, textAlign: 'left', verticalAlign: 'middle', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{artifact.size ? (artifact.size / 1024 / 1024).toFixed(2) + ' MB' : '--'}</td>
                                          <td style={{ padding: '8px 6px', color: '#888', fontSize: 13, textAlign: 'left', verticalAlign: 'middle', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            <Tooltip title={artifact.digest} placement="topLeft">
                                              <span style={{ display: 'inline-block', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', verticalAlign: 'middle' }}>{artifact.digest ? artifact.digest.slice(0, 16) + '...' : '--'}</span>
                                            </Tooltip>
                                          </td>
                                          <td style={{ padding: '8px 6px', color: '#888', fontSize: 13, textAlign: 'left', verticalAlign: 'middle', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            <Tooltip title={artifact.extra_attrs && artifact.extra_attrs.architecture ? artifact.extra_attrs.architecture : '--'} placement="topLeft">
                                              <span style={{ display: 'inline-block', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', verticalAlign: 'middle' }}>{artifact.extra_attrs && artifact.extra_attrs.architecture ? artifact.extra_attrs.architecture : '--'}</span>
                                            </Tooltip>
                                          </td>
                                          <td style={{ padding: '8px 6px', color: '#2563eb', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, textAlign: 'left', verticalAlign: 'middle', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            <Tooltip title={pullCmd} placement="topLeft">
                                              <span style={{ userSelect: 'all', display: 'inline-block', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', verticalAlign: 'middle' }}>{pullCmd}</span>
                                            </Tooltip>
                                            <span
                                              style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                                              onClick={() => {
                                                navigator.clipboard.writeText(pullCmd);
                                                message.success('已复制');
                                              }}
                                              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.18)'}
                                              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                                            >
                                              <CopyOutlined style={{ color: '#2563eb', fontSize: 18 }} />
                                            </span>
                                          </td>
                                        </tr>
                                      );
                                    }) : null
                                  ))}
                                </tbody>
                              </table>
                            ) : (
                              <div style={{ color: '#aaa', fontSize: 14, padding: 8 }}>暂无artifact</div>
                            )}
                          </div>
                        ))
                      )
                    )}
                  </Col>
                )}
              </React.Fragment>
            ))
          )}
        </Row>
      </Spin>
      {selectedProject && (
        <div style={{ marginTop: 40, maxWidth: 1100, marginLeft: 'auto', marginRight: 'auto' }}>
          <h3 style={{ marginBottom: 24 }}>项目 {selectedProject} 下的镜像仓库</h3>
          <Spin spinning={loadingImages}>
            {(!images || images.length === 0) && !loadingImages ? (
              <div style={{ textAlign: 'center', width: '100%' }}>
                <Empty description="暂无镜像仓库" />
              </div>
            ) : (
              images.map(image => {
                // 取所有tag，生成复制命令
                let tagList = [];
                if (image.artifacts && image.artifacts.length > 0) {
                  image.artifacts.forEach(artifact => {
                    if (artifact.tags && artifact.tags.length > 0) {
                      artifact.tags.forEach(tag => {
                        tagList.push(tag.name);
                      });
                    }
                  });
                }
                // 默认复制第一个tag
                const defaultTag = tagList.length > 0 ? tagList[0] : '';
                const pullCmd = `docker pull mingpower.cn:8866/${image.name}${defaultTag ? ':' + defaultTag : ''}`;
                // 所有tag的命令，带 version 信息（如有）
                const allTagCmds = (image.artifacts && image.artifacts.length > 0)
                  ? image.artifacts.flatMap(artifact =>
                      (artifact.tags && artifact.tags.length > 0)
                        ? artifact.tags.map(tag => {
                            let version = '';
                            if (tag.version) {
                              version = tag.version;
                            } else if (artifact.extra_attrs && artifact.extra_attrs.version) {
                              version = artifact.extra_attrs.version;
                            }
                            return `docker pull mingpower.cn:8866/${image.name}:${tag.name}` + (version ? `    # version: ${version}` : '');
                          })
                        : []
                    ).join('\n')
                  : '';
                return (
                  <Card
                    key={image.id || image.name}
                    bordered={false}
                    style={{
                      borderRadius: 14,
                      background: 'linear-gradient(90deg, #f8fafc 0%, #e0f7fa 100%)',
                      boxShadow: '0 2px 8px #e0f7fa',
                      marginBottom: 18,
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      cursor: 'pointer',
                      transition: 'box-shadow 0.2s',
                    }}
                    bodyStyle={{ padding: 18 }}
                    hoverable
                    onClick={() => {
                      setModalCmd(allTagCmds || pullCmd);
                      setModalVisible(true);
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap', marginBottom: 8 }}>
                      <span style={{ fontWeight: 600, fontSize: 17, color: '#1d3557', minWidth: 180 }}>{image.name}</span>
                      <span style={{ color: '#388e3c', fontWeight: 600, fontSize: 14 }}>最新Tag: <span style={{ fontWeight: 700 }}>{(image.artifacts && image.artifacts[0] && image.artifacts[0].tags && image.artifacts[0].tags[0]) ? image.artifacts[0].tags[0].name : '--'}</span></span>
                      <span style={{ color: '#1976d2', fontWeight: 600, fontSize: 14 }}>Pull次数: <span style={{ fontWeight: 700 }}>{image.pull_count !== undefined ? image.pull_count : '--'}</span></span>
                      <span style={{ color: '#ef6c00', fontWeight: 600, fontSize: 14 }}>创建时间: <span style={{ fontWeight: 700 }}>{image.creation_time ? image.creation_time.slice(0, 10) : '--'}</span></span>
                      <span style={{ color: '#6d4caf', fontWeight: 600, fontSize: 14 }}>项目: <span style={{ fontWeight: 700 }}>{image.project_id !== undefined ? image.project_id : '--'}</span></span>
                    </div>
                    {/* artifact详细信息列表 */}
                    <div style={{ width: '100%' }}>
                      {(image.artifacts && image.artifacts.length > 0) ? (
                        <table style={{ width: '100%', borderCollapse: 'collapse', background: 'transparent' }}>
                          <thead>
                            <tr style={{ background: '#f0f5ff' }}>
                              <th style={{ padding: '8px 6px', fontWeight: 700, color: '#1d3557', fontSize: 14, borderRadius: 4, textAlign: 'left' }}>Tag</th>
                              <th style={{ padding: '8px 6px', fontWeight: 700, color: '#1d3557', fontSize: 14, borderRadius: 4, textAlign: 'left' }}>大小</th>
                              <th style={{ padding: '8px 6px', fontWeight: 700, color: '#1d3557', fontSize: 14, borderRadius: 4, textAlign: 'left' }}>Digest</th>
                              <th style={{ padding: '8px 6px', fontWeight: 700, color: '#1d3557', fontSize: 14, borderRadius: 4, textAlign: 'left' }}>架构</th>
                            </tr>
                          </thead>
                          <tbody>
                            {image.artifacts.map((artifact, idx) => (
                              artifact.tags && artifact.tags.length > 0 && artifact.tags.map((tag, tIdx) => (
                                <tr key={tag.name + tIdx} style={{ borderBottom: '1px solid #e0e7ef' }}>
                                  <td style={{ padding: '8px 6px', fontWeight: 600, color: '#1890ff', fontSize: 14 }}>{tag.name}</td>
                                  <td style={{ padding: '8px 6px', color: '#555', fontSize: 13 }}>{artifact.size ? (artifact.size / 1024 / 1024).toFixed(2) + ' MB' : '--'}</td>
                                  <td style={{ padding: '8px 6px', color: '#888', fontSize: 13 }}>{artifact.digest ? artifact.digest.slice(0, 16) + '...' : '--'}</td>
                                  <td style={{ padding: '8px 6px', color: '#888', fontSize: 13 }}>{artifact.extra_attrs && artifact.extra_attrs.architecture ? artifact.extra_attrs.architecture : '--'}</td>
                                </tr>
                              ))
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <div style={{ color: '#aaa', fontSize: 14, padding: 12 }}>暂无artifact信息</div>
                      )}
                    </div>
                  </Card>
                );
              })
            )}
          </Spin>
        </div>
      )}
      <Modal
        title="拉取命令"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        bodyStyle={{ padding: 0 }}
      >
        <div style={{ display: 'flex', alignItems: 'stretch', padding: 0, borderRadius: 10, overflow: 'hidden', border: '1px solid #e5e7eb', boxShadow: '0 2px 12px #e0e7ff' }}>
          <pre style={{
            background: '#f6f8fa',
            borderRadius: 0,
            padding: 18,
            fontSize: 15,
            overflowX: 'auto',
            margin: 0,
            flex: 1,
            minHeight: 120,
            userSelect: 'all',
            border: 'none',
            wordBreak: 'break-all',
          }}>
            <code>{modalCmd}</code>
          </pre>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              minWidth: 60,
              background: '#f6f8fa',
              borderRadius: 0,
              cursor: 'pointer',
              transition: 'background 0.18s, transform 0.18s',
              fontSize: 24,
              borderLeft: '1px solid #e5e7eb',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.18)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            onClick={() => {
              navigator.clipboard.writeText(modalCmd);
              message.success('已复制成功');
            }}
          >
            <CopyOutlined style={{ color: '#2563eb', fontSize: 28 }} />
          </span>
        </div>
      </Modal>
      {/* artifact详情json弹窗 */}
      <Modal
        title={<span style={{ fontWeight: 700, fontSize: 20, color: '#2563eb', letterSpacing: 1 }}>镜像详情</span>}
        open={artifactDetailVisible}
        onCancel={() => setArtifactDetailVisible(false)}
        footer={null}
        width={720}
        bodyStyle={{ background: 'linear-gradient(120deg, #232946 0%, #1a2233 100%)', borderRadius: 16, padding: 0, boxShadow: '0 4px 32px #0003' }}
        style={{ top: 80 }}
      >
        <div
          style={{
            padding: 28,
            background: 'none',
            borderRadius: 16,
            color: '#e3eafc',
            fontFamily: 'Fira Mono, Consolas, monospace',
            fontSize: 16,
            maxHeight: 600,
            overflow: 'auto',
            boxShadow: '0 2px 16px #23294644',
            border: '1px solid #232946',
          }}
          className="artifact-json-scroll"
        >
          <pre style={{
            margin: 0,
            color: '#e3eafc',
            background: 'none',
            fontSize: 16,
            lineHeight: 1.8,
            wordBreak: 'break-all',
            whiteSpace: 'pre-wrap',
            letterSpacing: 0.2,
          }}>
            {artifactDetailData ? JSON.stringify(artifactDetailData, null, 2) : ''}
          </pre>
        </div>
      </Modal>
    </React.Fragment>
  );
};

export default HarborRepoList;
