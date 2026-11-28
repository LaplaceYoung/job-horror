/* Theme configuration. Replace this file when adapting the template to a new ordinary website. */
window.HORROR_THEME = {
  key: 'horror_site_template_v1',
  normalSiteName: '安居便民网',
  corruptedSiteName: '安息便民网',
  city: '北京',
  victim: '林晓蔓',
  medium: {
    kind: 'service', objectName: '404号企业夜间保洁', cta: '预约服务', chatRole: '客服周琴',
    cursedId: 'x404', price: '44元/次', location: '望京 4号办公楼 404室'
  },
  assets: {
    normal: 'assets/office_normal.jpg', abnormal: 'assets/office_ghost.jpg',
    secondNormal: 'assets/corridor_normal.jpg', secondGhost: 'assets/corridor_ghost.jpg',
    agentNormal: 'assets/hr_normal.jpg', agentGhost: 'assets/hr_ghost.jpg', jumpscare: 'assets/face_jumpscare.jpg'
  },
  whispers: ['她在看你', '别回头', '0404', '门没有锁', '你也来了', '在你后面'],
  questions: ['您是否独居？', '晚上休息时，您会关卧室门吗？', '您家玄关或卧室里有镜子吗？', '此刻，您确定房间里只有您一个人吗？'],
  vrScenes: [
    { img: 'assets/corridor_normal.jpg', ghost: 'assets/corridor_ghost.jpg', label: '楼道', hint: '用手电查看走廊尽头' },
    { img: 'assets/office_normal.jpg', ghost: 'assets/office_ghost.jpg', label: '客厅', hint: '光圈停在异常处片刻' }
  ],
  ending: {
    title: '永久服务协议', organization: '安居便民服务中心',
    clause: '乙方须陪伴上一任服务人员，直到下一位预约者到来。'
  }
};
