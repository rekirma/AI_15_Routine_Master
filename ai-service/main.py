from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import openai
import os
from dotenv import load_dotenv
import json
from datetime import datetime, timedelta
import asyncio

load_dotenv()

app = FastAPI(title="AI Routine Master - Schedule Engine", version="1.0.0")

# OpenAI API 설정
openai.api_key = os.getenv("OPENAI_API_KEY")

class EssentialRoutine(BaseModel):
    id: int
    title: str
    day_of_week: int  # 0=Sunday, 1=Monday, ..., 6=Saturday
    start_time: str   # HH:MM format
    end_time: str     # HH:MM format
    preparation_time: int = 0  # minutes
    cleanup_time: int = 0      # minutes

class Goal(BaseModel):
    id: int
    title: str
    category: str
    target_duration: int      # total minutes needed
    duration_per_session: int # minutes per session
    target_sessions: int      # number of sessions needed
    start_date: str          # YYYY-MM-DD format
    end_date: str            # YYYY-MM-DD format

class ScheduleRequest(BaseModel):
    user_id: int
    goal: Goal
    essential_routines: List[EssentialRoutine]
    start_date: str  # YYYY-MM-DD format
    end_date: str    # YYYY-MM-DD format

class GeneratedSchedule(BaseModel):
    goal_id: int
    scheduled_date: str  # YYYY-MM-DD format
    start_time: str      # HH:MM format
    end_time: str        # HH:MM format
    confidence_score: float  # 0.0 to 1.0

class GapRoutine(BaseModel):
    id: int
    title: str
    duration: int  # minutes
    category: str

class GapRoutineSuggestion(BaseModel):
    suggested_date: str  # YYYY-MM-DD format
    start_time: str      # HH:MM format
    end_time: str        # HH:MM format
    routine_id: Optional[int] = None
    routine_title: str
    confidence_score: float

class GapRoutineRequest(BaseModel):
    user_id: int
    gap_routines: List[GapRoutine]
    start_date: str  # YYYY-MM-DD format
    end_date: str    # YYYY-MM-DD format

@app.get("/health")
async def health_check():
    return {"status": "OK", "timestamp": datetime.now().isoformat()}

@app.post("/generate-schedule", response_model=List[GeneratedSchedule])
async def generate_schedule(request: ScheduleRequest):
    """
    AI를 사용하여 필수 루틴을 피해 목표 달성을 위한 일정을 자동 생성합니다.
    """
    try:
        # 필수 루틴을 시간 블록으로 변환
        essential_blocks = []
        for routine in request.essential_routines:
            essential_blocks.append({
                "day": routine.day_of_week,
                "start": routine.start_time,
                "end": routine.end_time,
                "title": routine.title
            })

        # AI 프롬프트 생성
        prompt = f"""
당신은 바쁜 직장인을 위한 AI 루틴 스케줄러입니다. 
사용자의 필수 루틴을 피해 목표 달성을 위한 일정을 생성해주세요.

목표 정보:
- 제목: {request.goal.title}
- 카테고리: {request.goal.category}
- 세션당 시간: {request.goal.duration_per_session}분
- 필요한 세션 수: {request.goal.target_sessions}회
- 목표 기간: {request.goal.start_date} ~ {request.goal.end_date}

필수 루틴 (피해야 할 시간):
{json.dumps(essential_blocks, ensure_ascii=False, indent=2)}

요구사항:
1. 필수 루틴과 겹치지 않는 시간에만 일정을 배치
2. 주 3회 이상의 일정을 생성
3. 각 세션은 {request.goal.duration_per_session}분
4. {request.goal.target_sessions}회의 세션을 {request.goal.start_date}부터 {request.goal.end_date}까지 배치
5. 출퇴근 시간을 고려하여 현실적인 시간대에 배치
6. 각 일정에 대한 신뢰도 점수(0.0-1.0) 포함

응답 형식:
```json
[
  {{
    "goal_id": {request.goal.id},
    "scheduled_date": "YYYY-MM-DD",
    "start_time": "HH:MM",
    "end_time": "HH:MM",
    "confidence_score": 0.8
  }}
]
```
"""

        # OpenAI API 호출
        response = await openai.ChatCompletion.acreate(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "당신은 전문적인 일정 관리 AI입니다. 사용자의 필수 루틴을 피해 현실적이고 달성 가능한 일정을 생성합니다."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=2000
        )

        # 응답 파싱
        content = response.choices[0].message.content
        # JSON 부분만 추출
        json_start = content.find('[')
        json_end = content.rfind(']') + 1
        json_content = content[json_start:json_end]
        
        schedules = json.loads(json_content)
        
        # Pydantic 모델로 변환
        result = []
        for schedule in schedules:
            result.append(GeneratedSchedule(**schedule))
        
        return result

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"스케줄 생성 중 오류가 발생했습니다: {str(e)}")

@app.post("/suggest-gap-routines", response_model=List[GapRoutineSuggestion])
async def suggest_gap_routines(request: GapRoutineRequest):
    """
    15분 이상의 빈 시간을 찾아 간단한 루틴을 추천합니다.
    """
    try:
        # 간단한 틈새 시간 감지 로직 (실제로는 더 복잡한 알고리즘 필요)
        suggestions = []
        
        # 예시: 매일 오전 9시, 오후 3시에 15분 틈새 시간이 있다고 가정
        start_date = datetime.strptime(request.start_date, "%Y-%m-%d")
        end_date = datetime.strptime(request.end_date, "%Y-%m-%d")
        
        current_date = start_date
        while current_date <= end_date:
            # 오전 9시 틈새 시간
            if request.gap_routines:
                routine = request.gap_routines[0]  # 첫 번째 루틴 사용
                suggestions.append(GapRoutineSuggestion(
                    suggested_date=current_date.strftime("%Y-%m-%d"),
                    start_time="09:00",
                    end_time="09:15",
                    routine_id=routine.id,
                    routine_title=routine.title,
                    confidence_score=0.7
                ))
            
            current_date += timedelta(days=1)
        
        return suggestions

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"틈새 루틴 추천 중 오류가 발생했습니다: {str(e)}")

@app.post("/analyze-progress")
async def analyze_progress(goal_id: int, completed_sessions: int, total_sessions: int, days_remaining: int):
    """
    목표 달성 진행률을 분석하고 필요한 경우 새로운 플랜을 제안합니다.
    """
    try:
        completion_rate = completed_sessions / total_sessions if total_sessions > 0 else 0
        expected_completion_rate = (total_sessions - days_remaining) / total_sessions if total_sessions > 0 else 0
        
        analysis = {
            "current_completion_rate": completion_rate,
            "expected_completion_rate": expected_completion_rate,
            "is_on_track": completion_rate >= expected_completion_rate * 0.8,
            "recommendations": []
        }
        
        if not analysis["is_on_track"]:
            if completion_rate < expected_completion_rate * 0.5:
                analysis["recommendations"].append("목표 달성이 어려워 보입니다. 세션 시간을 줄이거나 목표를 조정하는 것을 고려해보세요.")
            else:
                analysis["recommendations"].append("조금 더 노력하면 목표 달성이 가능합니다. 주간 세션 수를 늘려보세요.")
        
        return analysis

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"진행률 분석 중 오류가 발생했습니다: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
