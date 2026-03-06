import React, { useState, useEffect } from 'react';
import { Search, Settings, Calendar, UtensilsCrossed, AlertCircle, CheckCircle2 } from 'lucide-react';
import './index.css';

const API_KEY = 'b337fff3f7a344579f45e8a21409f58f';

const ALLERGY_MAP = {
  '1': '난류', '2': '우유', '3': '메밀', '4': '땅콩', '5': '대두',
  '6': '밀', '7': '고등어', '8': '게', '9': '새우', '10': '돼지고기',
  '11': '복숭아', '12': '토마토', '13': '아황산염', '14': '호두', '15': '닭고기',
  '16': '쇠고기', '17': '오징어', '18': '조개류', '19': '잣'
};

function App() {
  const [activeTab, setActiveTab] = useState('lunch');
  const [schoolSearch, setSchoolSearch] = useState('');
  const [schools, setSchools] = useState([]);
  const [selectedSchool, setSelectedSchool] = useState(JSON.parse(localStorage.getItem('selectedSchool')) || null);
  const [allergies, setAllergies] = useState(JSON.parse(localStorage.getItem('userAllergies')) || []);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem('selectedSchool', JSON.stringify(selectedSchool));
  }, [selectedSchool]);

  useEffect(() => {
    localStorage.setItem('userAllergies', JSON.stringify(allergies));
  }, [allergies]);

  useEffect(() => {
    if (selectedSchool && activeTab === 'lunch') {
      fetchMenu();
    }
  }, [selectedSchool, date, activeTab]);

  const searchSchool = async () => {
    if (!schoolSearch) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`https://open.neis.go.kr/hub/schoolInfo?KEY=${API_KEY}&Type=json&SCHUL_NM=${encodeURIComponent(schoolSearch)}`);
      const data = await response.json();
      if (data.schoolInfo) {
        setSchools(data.schoolInfo[1].row);
      } else {
        setError('학교를 찾을 수 없습니다.');
        setSchools([]);
      }
    } catch (err) {
      setError('검색 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const fetchMenu = async () => {
    setLoading(true);
    setError('');
    const formattedDate = date.replace(/-/g, '');
    try {
      const response = await fetch(`https://open.neis.go.kr/hub/mealServiceDietInfo?KEY=${API_KEY}&Type=json&ATPT_OFCDC_SC_CODE=${selectedSchool.ATPT_OFCDC_SC_CODE}&SD_SCHUL_CODE=${selectedSchool.SD_SCHUL_CODE}&MLSV_YMD=${formattedDate}`);
      const data = await response.json();
      if (data.mealServiceDietInfo) {
        setMenu(data.mealServiceDietInfo[1].row[0]);
      } else {
        setMenu(null);
        setError('해당 날짜의 급식 정보가 없습니다.');
      }
    } catch (err) {
      setError('급식 정보를 가져오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const hasAllergy = (dish) => {
    const match = dish.match(/\(([0-9.]+)\)/);
    if (!match) return false;
    const codes = match[1].split('.');
    return codes.some(code => allergies.includes(code));
  };

  const toggleAllergy = (code) => {
    if (allergies.includes(code)) {
      setAllergies(allergies.filter(a => a !== code));
    } else {
      setAllergies([...allergies, code]);
    }
  };

  return (
    <div className="app-container">
      <header style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', margin: 0, background: 'linear-gradient(to right, #8b5cf6, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Ice Lunch
        </h1>
        <p style={{ opacity: 0.7, marginTop: '0.5rem' }}>오늘의 학교 급식을 확인하세요</p>
      </header>

      <nav className="tab-nav">
        <div 
          className={`tab-item ${activeTab === 'lunch' ? 'active' : ''}`}
          onClick={() => setActiveTab('lunch')}
        >
          <UtensilsCrossed size={18} style={{ marginRight: '6px' }} />
          오늘의 급식
        </div>
        <div 
          className={`tab-item ${activeTab === 'allergy' ? 'active' : ''}`}
          onClick={() => setActiveTab('allergy')}
        >
          <Settings size={18} style={{ marginRight: '6px' }} />
          알러지 설정
        </div>
      </nav>

      <main>
        {activeTab === 'lunch' ? (
          <div className="animate-fade-in">
            <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <input 
                  type="text" 
                  className="input-glass" 
                  placeholder="학교명을 입력하세요 (예: 서울고)" 
                  value={schoolSearch}
                  onChange={(e) => setSchoolSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && searchSchool()}
                />
                <button className="btn-primary" onClick={searchSchool}>
                  <Search size={20} />
                </button>
              </div>

              {schools.length > 0 && !selectedSchool && (
                <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {schools.map(school => (
                    <div 
                      key={school.SD_SCHUL_CODE} 
                      className="glass-card" 
                      style={{ padding: '0.8rem 1.2rem', cursor: 'pointer', fontSize: '0.9rem', borderColor: 'rgba(255,255,255,0.05)' }}
                      onClick={() => {
                        setSelectedSchool(school);
                        setSchools([]);
                      }}
                    >
                      {school.SCHUL_NM} <span style={{ opacity: 0.5, fontSize: '0.8rem' }}>| {school.ORG_RDNMA}</span>
                    </div>
                  ))}
                </div>
              )}

              {selectedSchool && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <CheckCircle2 color="#10b981" size={18} style={{ marginRight: '8px' }} />
                    <span style={{ fontWeight: 600 }}>{selectedSchool.SCHUL_NM}</span>
                  </div>
                  <button 
                    style={{ background: 'transparent', border: 'none', color: '#8b5cf6', fontSize: '0.8rem', cursor: 'pointer', textDecoration: 'underline' }}
                    onClick={() => setSelectedSchool(null)}
                  >
                    변경
                  </button>
                </div>
              )}
            </div>

            {selectedSchool && (
              <div className="glass-card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <input 
                    type="date" 
                    className="input-glass" 
                    style={{ width: 'auto', padding: '0.5rem 0.8rem' }}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', opacity: 0.7 }}>
                    <Calendar size={18} style={{ marginRight: '6px' }} />
                    <span style={{ fontSize: '0.9rem' }}>{date}</span>
                  </div>
                </div>

                {loading ? (
                  <div style={{ textAlign: 'center', padding: '2rem' }}>로딩 중...</div>
                ) : error ? (
                  <div style={{ textAlign: 'center', padding: '2rem', color: '#ef4444', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                    <AlertCircle size={32} />
                    {error}
                  </div>
                ) : menu ? (
                  <div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem', color: '#8b5cf6' }}>
                      🍽️ {menu.MMEAL_SC_NM} (중식)
                    </div>
                    <div style={{ lineHeight: '2' }}>
                      {menu.DDISH_NM.split('<br/>').map((dish, i) => {
                        const hasAllergyItem = hasAllergy(dish);
                        return (
                          <div key={i} className={hasAllergyItem ? 'allergy-badge' : ''}>
                            {dish.replace(/\(([0-9.]+)\)/g, '')}
                            {hasAllergyItem && <span style={{ fontSize: '0.7rem', marginLeft: '5px' }}>(알러지 주의!)</span>}
                          </div>
                        );
                      })}
                    </div>
                    <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-glass)', fontSize: '0.85rem', opacity: 0.7 }}>
                      {menu.NTR_INFO.split('<br/>').join(', ')}
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '2rem', opacity: 0.5 }}>검색된 급식이 없습니다.</div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="animate-fade-in glass-card" style={{ padding: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem', marginTop: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Settings size={24} />
              나의 알러지 정보
            </h2>
            <p style={{ opacity: 0.7, fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              체크한 항목이 포함된 메뉴는 급식 목록에서 빨간색으로 표시됩니다.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.8rem' }}>
              {Object.entries(ALLERGY_MAP).map(([code, name]) => (
                <div 
                  key={code}
                  className={`glass-card ${allergies.includes(code) ? 'active' : ''}`}
                  style={{ 
                    padding: '0.8rem', 
                    textAlign: 'center', 
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    transition: '0.2s',
                    backgroundColor: allergies.includes(code) ? 'var(--primary)' : 'rgba(255,255,255,0.03)',
                    borderColor: allergies.includes(code) ? 'var(--primary)' : 'var(--border-glass)'
                  }}
                  onClick={() => toggleAllergy(code)}
                >
                  {name}
                </div>
              ))}
            </div>
            <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#fca5a5', fontSize: '0.85rem' }}>
              * 알러지 유발 식품 표시 대상: 난류, 우유, 메밀, 땅콩, 대두, 밀, 고등어, 게, 새우, 돼지고기, 복숭아, 토마토, 아황산염, 호두, 닭고기, 쇠고기, 오징어, 조개류(굴, 전복, 홍합 포함), 잣
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
