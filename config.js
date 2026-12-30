// Fill in your IDs and image URLs.
// In ranks: main = role in MAIN server, dept = matching role in DEPARTMENT server.
module.exports = {
  prefix: '!',
  mainGuildId: '1566066035084234762',
  footerImage: '', // shared by all departments

  departments: {
    wapol: {
      name: 'Western Australia Police Force',
      banner: '', // Police Department: top banner URL
      bottomBanner: '', // Police Department: banner above the buttons
      guildId: '1582330956646322288',
      verifiedRoleId: 'VERIFIED_ROLE_IN_DEPT_SERVER',
      verifyLink: 'https://docksys.xyz',
      ranks: {
        Member: { main: '1566066035159859302', dept: '1582330956994318546' },
        Command: { main: '1566066035159859302', dept: '1582330956994318546' },
      },
    },

    dfes: {
      name: 'Department of Fire and Emergency Services',
      banner: '', // Fire Department: top banner URL
      bottomBanner: '', // Fire Department: banner above the buttons
      guildId: '1583008273320255551',
      verifiedRoleId: '1587795313962393631',
      verifyLink: 'https://docksys.xyz',
      ranks: {
        Member: { main: '1566066035159859301', dept: '1584733430250217492' },
        Command: { main: '1566066035159859301', dept: '1584733430250217492' },
      },
    },

    ambulance: {
      name: 'Ambulance',
      banner: '', // Ambulance: top banner URL
      bottomBanner: '', // Ambulance: banner above the buttons
      guildId: 'DEPT_SERVER_ID',
      verifiedRoleId: 'VERIFIED_ROLE_IN_DEPT_SERVER',
      verifyLink: 'https://docksys.xyz',
      ranks: {
        Member: { main: 'MAIN_ROLE_ID', dept: 'DEPT_ROLE_ID' },
        Command: { main: 'MAIN_ROLE_ID', dept: 'DEPT_ROLE_ID' },
      },
    },

    adf: {
      name: 'Australian Defence Force',
      banner: '', // Australian Defence Force: top banner URL
      bottomBanner: '', // Australian Defence Force: banner above the buttons
      guildId: 'DEPT_SERVER_ID',
      verifiedRoleId: 'VERIFIED_ROLE_IN_DEPT_SERVER',
      verifyLink: 'https://docksys.xyz',
      ranks: {
        Member: { main: 'MAIN_ROLE_ID', dept: 'DEPT_ROLE_ID' },
        Command: { main: 'MAIN_ROLE_ID', dept: 'DEPT_ROLE_ID' },
      },
    },

    dot1: {
      name: 'DOT 1',
      banner: '', // DOT 1: top banner URL
      bottomBanner: '', // DOT 1: banner above the buttons
      guildId: 'DEPT_SERVER_ID',
      verifiedRoleId: 'VERIFIED_ROLE_IN_DEPT_SERVER',
      verifyLink: 'https://docksys.xyz',
      ranks: {
        Member: { main: 'MAIN_ROLE_ID', dept: 'DEPT_ROLE_ID' },
        Command: { main: 'MAIN_ROLE_ID', dept: 'DEPT_ROLE_ID' },
      },
    },

    dot2: {
      name: 'DOT 2',
      banner: '', // DOT 2: top banner URL
      bottomBanner: '', // DOT 2: banner above the buttons
      guildId: 'DEPT_SERVER_ID',
      verifiedRoleId: 'VERIFIED_ROLE_IN_DEPT_SERVER',
      verifyLink: 'https://docksys.xyz',
      ranks: {
        Member: { main: 'MAIN_ROLE_ID', dept: 'DEPT_ROLE_ID' },
        Command: { main: 'MAIN_ROLE_ID', dept: 'DEPT_ROLE_ID' },
      },
    },
  },
};