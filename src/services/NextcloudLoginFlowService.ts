import {type NextcloudLoginFlowStartResponseDto,} from "@/dto/response/NextcloudLoginFlowStartResponseDto";
import {type NextcloudCredentialsDto} from "@/dto/utils/NextcloudCredentialsDto";
import {
    type NextcloudLoginFlowPollResponseDto,
    nextcloudLoginFlowPollResponseDtoSchema,
} from "@/dto/response/NextcloudLoginFlowPollResponseDto";
import nextcloudAxiosClient from "@/services/utils/nextcloudAxiosClient";

export default class NextcloudLoginFlowService {
    static async start(serverUrl: string): Promise<NextcloudLoginFlowStartResponseDto> {
        return nextcloudAxiosClient.post<NextcloudLoginFlowStartResponseDto>(
            `${serverUrl}/index.php/login/v2`,
        ).then(res => res.data);
    }

    static async poll(pollToken: string, endpoint: string, signal: AbortSignal): Promise<NextcloudCredentialsDto | null> {
        const request = () => nextcloudAxiosClient.post<NextcloudLoginFlowPollResponseDto>(
            endpoint,
            {token: pollToken},
            {signal, validateStatus: status => status === 200 || status === 404},
        );

        let response = await request();
        while (response.status === 404) {
            await new Promise(resolve => setTimeout(resolve, 2000));
            if (signal.aborted) return null;
            response = await request();
        }

        const pollResponse = nextcloudLoginFlowPollResponseDtoSchema.safeParse(response.data);

        return pollResponse.success ? pollResponse.data : null;
    }
}
