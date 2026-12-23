// src/modules/post/post.controller.ts
import { Request, Response } from "express";
import {
  createPostSchema,
  dashboardPostsQuerySchema,
  listPostsQuerySchema,
  postSlugParamSchema,
  searchPostsQuerySchema,
  updatePostSchema,
} from "./post.schema.js";
import * as PostService from "./post.service.js";
import { sendResponse } from "@/utils/api-response.js";

export async function listPublic(req: Request, res: Response) {
  const { limit, cursor } = listPostsQuerySchema.parse(req.query);

  const result = await PostService.listPublishedPosts({
    limit,
    cursor,
    userId: req.user?.id,
  });

  return sendResponse(res, {
    data: result.items,
    meta: result.pageInfo,
  });
}

export async function searchPublic(req: Request, res: Response) {
  const { q, limit, offset } = searchPostsQuerySchema.parse(req.query);

  const result = await PostService.searchPublishedPosts({
    query: q,
    limit,
    offset,
    userId: req.user?.id,
  });

  return sendResponse(res, {
    data: result.items,
    meta: result.pageInfo,
  });
}

export async function listDashboard(req: Request, res: Response) {
  const query = dashboardPostsQuerySchema.parse(req.query);

  const result = await PostService.listDashboardPosts(req.user!, query);

  return sendResponse(res, {
    data: result.items,
    meta: result.pageInfo,
  });
}

export async function getPost(req: Request, res: Response) {
  const { slug } = postSlugParamSchema.parse(req.params);
  const user = req.user ?? null;

  const post = await PostService.getPostBySlug(user, slug, req.ip!,req.authError);

  return sendResponse(res, {
    data: post,
  });
}
export async function createPost(req: Request, res: Response) {
  const body = createPostSchema.parse(req.body);

  const post = await PostService.createPost(req.user!.id, body);

  return sendResponse(res, {
    statusCode: 201,
    message: "Post created successfully.",
    data: post,
  });
}
export async function updatePost(req: Request, res: Response) {
  const body = updatePostSchema.parse(req.body);
  const { slug } = postSlugParamSchema.parse(req.params);

  const post = await PostService.updatePost(req.user!, slug, body);

  return sendResponse(res, {
    message: `Post with id ${post.id} has been successfully updated.`,
    data: post,
  });
}

export async function deletePost(req: Request, res: Response) {
  const { slug } = postSlugParamSchema.parse(req.params);

  const post = await PostService.deletePost(req.user!, slug);

  return sendResponse(res, {
    message: `Post with id ${post.id} has been successfully deleted.`,
  });
}
